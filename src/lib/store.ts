import {
  DEFAULT_SPY_COUNT,
  DEFAULT_TIMER_MINUTES,
  MAX_PLAYERS,
  MIN_PLAYERS,
} from "./game-rules";
import { toggleTimer, type GameTimer } from "./game-timer";
import { generateLobbyCode } from "./lobby-code";
import { ALL_LOCATIONS, DEFAULT_LOCATION_NAMES } from "./locations";
import { notifyLobbyChanged } from "./realtime";
import { redis } from "./redis";

export interface Player {
  id: string;
  name: string;
  isHost: boolean;
  sessionTokenHash: string;
  role?: string;
  isSpy?: boolean;
}

export type GameStatus = "LOBBY" | "IN_PROGRESS";

export interface LobbySettings {
  selectedLocations: string[];
  timerDuration: number; // in minutes
  spyCount: number;
}

export interface Lobby extends GameTimer {
  code: string;
  /** Incremented by every update, to detect concurrent ones. */
  version: number;
  players: Player[];
  status: GameStatus;
  location?: string;
  settings: LobbySettings;
}

const LOBBY_TTL_SECONDS = 86400;
const UPDATE_ATTEMPTS = 30;

const COMPARE_AND_SET_LOBBY_SCRIPT = `
local current = redis.call("get", KEYS[1])
if not current then
  return -1
end
local lobby = cjson.decode(current)
local current_version = tonumber(lobby.version)
local expected_version = tonumber(ARGV[1])
if current_version ~= expected_version then
  return 0
end

if ARGV[2] == "" then
  redis.call("del", KEYS[1])
else
  redis.call("set", KEYS[1], ARGV[2], "ex", ARGV[3])
end

return 1
`;

const getLobbyKey = (code: string) => `lobby:${code}`;

/** Fisher-Yates shuffle returning a new array of the same element references. */
const shuffle = <T>(items: readonly T[]): T[] => {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
  }
  return shuffled;
};

const waitForRetry = () =>
  new Promise((resolve) =>
    setTimeout(resolve, 5 + Math.floor(Math.random() * 15)),
  );

export type UpdateResult =
  { success: true } | { success: false; reason: "not_found" | "rejected" };

/**
 * Applies `updater` to the stored lobby, retrying if someone else changed it in
 * the meantime. The updater edits the lobby in place, or returns false to
 * refuse the change. A lobby left without players is deleted.
 */
const updateLobby = async (
  code: string,
  updater: (lobby: Lobby) => void | false,
): Promise<UpdateResult> => {
  for (let attempt = 0; attempt < UPDATE_ATTEMPTS; attempt++) {
    const lobby = await redis.get<Lobby>(getLobbyKey(code));
    if (!lobby) return { success: false, reason: "not_found" };

    const expectedVersion = lobby.version;
    if (updater(lobby) === false) return { success: false, reason: "rejected" };

    lobby.version++;
    const isEmpty = lobby.players.length === 0;
    const writeResult = await redis.eval<string[], number>(
      COMPARE_AND_SET_LOBBY_SCRIPT,
      [getLobbyKey(code)],
      [
        expectedVersion.toString(),
        isEmpty ? "" : JSON.stringify(lobby),
        LOBBY_TTL_SECONDS.toString(),
      ],
    );

    if (writeResult === 1) {
      if (!isEmpty) notifyLobbyChanged(code, lobby.version);
      return { success: true };
    }
    if (writeResult === -1) return { success: false, reason: "not_found" };

    await waitForRetry();
  }

  throw new Error("Lobby is busy. Please try again.");
};

const findCaller = (lobby: Lobby, sessionTokenHash: string) =>
  lobby.players.find((player) => player.sessionTokenHash === sessionTokenHash);

/** An update only the host may make, and only while the lobby is in `status`. */
const updateLobbyAsHost = (
  code: string,
  sessionTokenHash: string,
  status: GameStatus,
  updater: (lobby: Lobby, host: Player) => void | false,
) =>
  updateLobby(code, (lobby) => {
    const caller = findCaller(lobby, sessionTokenHash);
    if (!caller?.isHost || lobby.status !== status) return false;
    return updater(lobby, caller);
  });

export const store = {
  createLobby: async (
    hostName: string,
    sessionTokenHash: string,
  ): Promise<Lobby> => {
    const host: Player = {
      id: crypto.randomUUID(),
      name: hostName,
      isHost: true,
      sessionTokenHash,
    };

    for (;;) {
      const lobby: Lobby = {
        code: generateLobbyCode(),
        version: 0,
        players: [host],
        status: "LOBBY",
        isPaused: false,
        settings: {
          selectedLocations: DEFAULT_LOCATION_NAMES,
          timerDuration: DEFAULT_TIMER_MINUTES,
          spyCount: DEFAULT_SPY_COUNT,
        },
      };

      // `nx` refuses a code that is already in use, so try another one.
      const result = await redis.set(getLobbyKey(lobby.code), lobby, {
        ex: LOBBY_TTL_SECONDS,
        nx: true,
      });
      if (result === "OK") return lobby;
    }
  },

  joinLobby: async (
    code: string,
    playerName: string,
    sessionTokenHash: string,
  ): Promise<{ success: true } | { error: string }> => {
    let error = "Lobby not found";

    const result = await updateLobby(code, (lobby) => {
      if (lobby.status !== "LOBBY") {
        error = "Game already in progress";
        return false;
      }

      if (lobby.players.length >= MAX_PLAYERS) {
        error = "Lobby is full";
        return false;
      }

      const name = playerName.toLowerCase();
      if (lobby.players.some((p) => p.name.toLowerCase() === name)) {
        error = "Name already taken in this lobby";
        return false;
      }

      lobby.players.push({
        id: crypto.randomUUID(),
        name: playerName,
        isHost: false,
        sessionTokenHash,
      });
    });

    return result.success ? { success: true } : { error };
  },

  getLobbyForSession: async (code: string, sessionTokenHash: string) => {
    // A plain read, so polling never counts as a Redis write. The expiration
    // window is renewed by every mutation instead.
    const lobby = await redis.get<Lobby>(getLobbyKey(code));
    if (!lobby) return { error: "not_found" as const };

    const player = findCaller(lobby, sessionTokenHash);
    if (!player) return { error: "unauthorized" as const };

    return { lobby, player };
  },

  leaveLobby: (code: string, sessionTokenHash: string) =>
    updateLobby(code, (lobby) => {
      const caller = findCaller(lobby, sessionTokenHash);
      if (!caller) return false;

      lobby.players = lobby.players.filter((p) => p !== caller);

      const nextHost = lobby.players[0];
      if (caller.isHost && nextHost) nextHost.isHost = true;
    }),

  startGame: (code: string, sessionTokenHash: string) =>
    updateLobbyAsHost(code, sessionTokenHash, "LOBBY", (lobby) => {
      if (lobby.players.length < MIN_PLAYERS) return false;

      const { selectedLocations, spyCount } = lobby.settings;
      const [place] = shuffle(
        ALL_LOCATIONS.filter((l) => selectedLocations.includes(l.location)),
      );
      if (!place) return false;

      lobby.status = "IN_PROGRESS";
      lobby.location = place.location;
      lobby.isPaused = false;
      lobby.timerStartTime = Date.now();
      lobby.timerAccumulated = 0;

      // Shuffling the players (rather than the roles) decides both who spies
      // and which role each remaining player gets.
      shuffle(lobby.players).forEach((player, index) => {
        player.isSpy = index < spyCount;
        // Reuse role names when players outnumber the available roles.
        player.role = player.isSpy
          ? undefined
          : place.roles[index % place.roles.length];
      });
    }),

  togglePause: (code: string, sessionTokenHash: string) =>
    updateLobbyAsHost(code, sessionTokenHash, "IN_PROGRESS", (lobby) => {
      Object.assign(lobby, toggleTimer(lobby, Date.now()));
    }),

  resetGame: (code: string, sessionTokenHash: string) =>
    updateLobbyAsHost(code, sessionTokenHash, "IN_PROGRESS", (lobby) => {
      lobby.status = "LOBBY";
      lobby.location = undefined;
      lobby.isPaused = false;
      lobby.timerStartTime = undefined;
      lobby.timerAccumulated = undefined;
      for (const player of lobby.players) {
        player.role = undefined;
        player.isSpy = undefined;
      }
    }),

  promoteHost: (code: string, sessionTokenHash: string, newHostId: string) =>
    updateLobbyAsHost(code, sessionTokenHash, "LOBBY", (lobby, host) => {
      const newHost = lobby.players.find((p) => p.id === newHostId);
      if (!newHost) return false;

      host.isHost = false;
      newHost.isHost = true;
    }),

  kickPlayer: (code: string, sessionTokenHash: string, playerId: string) =>
    updateLobbyAsHost(code, sessionTokenHash, "LOBBY", (lobby, host) => {
      const target = lobby.players.find((p) => p.id === playerId);
      if (!target || target === host) return false;

      lobby.players = lobby.players.filter((p) => p !== target);
    }),

  updateSettings: (
    code: string,
    sessionTokenHash: string,
    settings: Partial<LobbySettings>,
  ) =>
    updateLobbyAsHost(code, sessionTokenHash, "LOBBY", (lobby) => {
      Object.assign(lobby.settings, settings);
    }),
};
