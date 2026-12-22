import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createGame,
  createLobby,
  PLAYER_NAMES,
  readLobby,
  session,
} from "@/test/helpers";
import { getSecondsRemaining } from "./game-timer";
import { ALL_LOCATIONS } from "./locations";
import { store, type GameStatus, type Lobby } from "./store";

const names = (lobby: Lobby) => lobby.players.map((p) => p.name);
const hosts = (lobby: Lobby) =>
  lobby.players.filter((p) => p.isHost).map((p) => p.name);
const idOf = (lobby: Lobby, name: string) =>
  lobby.players.find((p) => p.name === name)!.id;

describe("starting a game", () => {
  it.each([
    { players: 3, spies: 1 },
    { players: 3, spies: 2 },
    { players: 8, spies: 1 },
    { players: 12, spies: 2 },
  ])(
    "deals $spies spies and valid roles to $players players",
    async ({ players, spies }) => {
      const lobby = await readLobby(await createGame(players, spies));

      expect(lobby.status).toBe("IN_PROGRESS");
      expect(lobby.settings.selectedLocations).toContain(lobby.location);
      expect(lobby.players).toHaveLength(players);

      const spyPlayers = lobby.players.filter((p) => p.isSpy);
      expect(spyPlayers).toHaveLength(spies);
      expect(spyPlayers.every((p) => p.role === undefined)).toBe(true);

      const { roles } = ALL_LOCATIONS.find(
        (l) => l.location === lobby.location,
      )!;
      const dealt = lobby.players.filter((p) => !p.isSpy).map((p) => p.role!);
      expect(dealt).toHaveLength(players - spies);
      expect(roles).toEqual(expect.arrayContaining(dealt));
      // A role repeats only once every other role has been handed out.
      expect(new Set(dealt).size).toBe(Math.min(dealt.length, roles.length));
    },
  );

  it("can make any player the spy, including the host", async () => {
    const code = await createLobby(3);
    const spies = new Set<string>();

    // The odds of a fair deal missing a player in 100 rounds are below 1e-16.
    for (let round = 0; round < 100; round++) {
      await store.startGame(code, session("Ann"));
      const { players } = await readLobby(code);
      spies.add(players.find((p) => p.isSpy)!.name);
      await store.resetGame(code, session("Ann"));
    }

    expect([...spies].sort()).toEqual(["Ann", "Bob", "Cy"]);
  });

  it("deals every role a location has, even to a small group", async () => {
    const [place] = ALL_LOCATIONS;
    const code = await createLobby(3);
    await store.updateSettings(code, session("Ann"), {
      selectedLocations: [place!.location],
    });
    const dealt = new Set<string>();

    // Two of the roles are dealt each round, so the odds of a fair deal missing
    // one in 200 rounds are below 1e-20.
    for (let round = 0; round < 200; round++) {
      await store.startGame(code, session("Ann"));
      for (const { role } of (await readLobby(code)).players) {
        if (role) dealt.add(role);
      }
      await store.resetGame(code, session("Ann"));
    }

    expect([...dealt].sort()).toEqual([...place!.roles].sort());
  });

  it("needs at least three players", async () => {
    const code = await createLobby(2);

    expect(await store.startGame(code, session("Ann"))).toMatchObject({
      success: false,
    });
    expect((await readLobby(code)).status).toBe("LOBBY");
  });

  it("does not redeal a game that is already running", async () => {
    const code = await createGame(5);
    const before = await readLobby(code);

    expect(await store.startGame(code, session("Ann"))).toMatchObject({
      success: false,
    });
    expect(await readLobby(code)).toEqual(before);
  });

  it("clears every secret when the game is reset", async () => {
    const code = await createGame(4);
    await store.resetGame(code, session("Ann"));

    const lobby = await readLobby(code);
    expect(lobby.status).toBe("LOBBY");
    expect(lobby.location).toBeUndefined();
    for (const player of lobby.players) {
      expect(player.role).toBeUndefined();
      expect(player.isSpy).toBeUndefined();
    }
  });
});

describe("joining", () => {
  const join = (code: string, name: string) =>
    store.joinLobby(code, name, session(name));

  it("adds the player as a guest", async () => {
    const code = await createLobby(1);
    await join(code, "Bob");

    const lobby = await readLobby(code);
    expect(names(lobby)).toEqual(["Ann", "Bob"]);
    expect(hosts(lobby)).toEqual(["Ann"]);
  });

  it.each([
    {
      reason: "the name is taken, ignoring case",
      setup: () => createLobby(2),
      name: "BOB",
      error: "Name already taken in this lobby",
    },
    {
      reason: "the lobby is full",
      setup: () => createLobby(12),
      name: "Zed",
      error: "Lobby is full",
    },
    {
      reason: "the game has started",
      setup: () => createGame(3),
      name: "Zed",
      error: "Game already in progress",
    },
    {
      reason: "the lobby does not exist",
      setup: async () => "NOPE00",
      name: "Zed",
      error: "Lobby not found",
    },
  ])("is refused when $reason", async ({ setup, name, error }) => {
    const code = await setup();
    const before = await readLobby(code);

    expect(await join(code, name)).toEqual({ error });
    expect(await readLobby(code)).toEqual(before);
  });
});

describe("leaving and host handoff", () => {
  it("keeps the host when a guest leaves", async () => {
    const code = await createLobby(3);
    await store.leaveLobby(code, session("Bob"));

    const lobby = await readLobby(code);
    expect(names(lobby)).toEqual(["Ann", "Cy"]);
    expect(hosts(lobby)).toEqual(["Ann"]);
  });

  it("hands host to the next player when the host leaves mid-game", async () => {
    const code = await createGame(4);
    await store.leaveLobby(code, session("Ann"));

    const lobby = await readLobby(code);
    expect(lobby.status).toBe("IN_PROGRESS");
    expect(hosts(lobby)).toEqual(["Bob"]);
    expect(await store.togglePause(code, session("Bob"))).toMatchObject({
      success: true,
    });
  });

  it("deletes the lobby when the last player leaves", async () => {
    const code = await createLobby(1);
    await store.leaveLobby(code, session("Ann"));

    expect(await readLobby(code)).toBeNull();
  });

  it("moves host powers when another player is promoted", async () => {
    const code = await createLobby(3);
    const cy = idOf(await readLobby(code), "Cy");
    await store.promoteHost(code, session("Ann"), cy);

    expect(hosts(await readLobby(code))).toEqual(["Cy"]);
    expect(await store.startGame(code, session("Ann"))).toMatchObject({
      success: false,
    });
    expect(await store.startGame(code, session("Cy"))).toMatchObject({
      success: true,
    });
  });
});

describe("host-only actions", () => {
  type Action = {
    name: string;
    during: GameStatus;
    run: (code: string, caller: string, targetId: string) => Promise<unknown>;
  };

  const actions: Action[] = [
    {
      name: "startGame",
      during: "LOBBY",
      run: (code, caller) => store.startGame(code, caller),
    },
    {
      name: "updateSettings",
      during: "LOBBY",
      run: (code, caller) =>
        store.updateSettings(code, caller, { timerDuration: 20 }),
    },
    {
      name: "promoteHost",
      during: "LOBBY",
      run: (code, caller, target) => store.promoteHost(code, caller, target),
    },
    {
      name: "kickPlayer",
      during: "LOBBY",
      run: (code, caller, target) => store.kickPlayer(code, caller, target),
    },
    {
      name: "togglePause",
      during: "IN_PROGRESS",
      run: (code, caller) => store.togglePause(code, caller),
    },
    {
      name: "resetGame",
      during: "IN_PROGRESS",
      run: (code, caller) => store.resetGame(code, caller),
    },
  ];
  const create = (status: GameStatus) =>
    status === "LOBBY" ? createLobby(4) : createGame(4);

  it.each(actions)("$name works only for the host", async (action) => {
    const code = await create(action.during);
    const before = await readLobby(code);
    const target = idOf(before, "Cy");

    for (const caller of [session("Bob"), session("stranger")]) {
      expect(await action.run(code, caller, target)).toEqual({
        success: false,
        reason: "rejected",
      });
    }
    expect(await readLobby(code)).toEqual(before);

    // The same call succeeds for the host, so only the caller was at fault.
    expect(await action.run(code, session("Ann"), target)).toMatchObject({
      success: true,
    });
  });

  it.each(actions)(
    "$name is refused outside its phase, even for the host",
    async (action) => {
      const code = await create(
        action.during === "LOBBY" ? "IN_PROGRESS" : "LOBBY",
      );
      const before = await readLobby(code);

      expect(
        await action.run(code, session("Ann"), idOf(before, "Cy")),
      ).toMatchObject({ success: false });
      expect(await readLobby(code)).toEqual(before);
    },
  );

  it("does not let the host kick themselves", async () => {
    const code = await createLobby(3);
    const ann = idOf(await readLobby(code), "Ann");

    expect(await store.kickPlayer(code, session("Ann"), ann)).toMatchObject({
      success: false,
    });
  });
});

describe("pausing and the timer", () => {
  const START = new Date("2026-01-01T00:00:00Z").getTime();
  const at = (seconds: number) => vi.setSystemTime(START + seconds * 1000);
  const remaining = async (code: string) => {
    const lobby = await readLobby(code);
    return getSecondsRemaining(
      { ...lobby, timerDuration: lobby.settings.timerDuration },
      Date.now(),
    );
  };

  // Only the clock is faked, so the store's retry delays still run.
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    at(0);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("counts only the time spent unpaused", async () => {
    const code = await createGame(3);
    const toggle = () => store.togglePause(code, session("Ann"));
    expect(await remaining(code)).toBe(480);

    at(60);
    expect(await remaining(code)).toBe(420);
    await toggle();

    at(360);
    expect(await remaining(code)).toBe(420);
    await toggle();

    at(390);
    expect(await remaining(code)).toBe(390);
    await toggle();

    at(1000);
    await toggle();
    at(1010);
    expect(await remaining(code)).toBe(380);
  });

  it("stops at zero instead of going negative", async () => {
    const code = await createGame(3);

    at(479.5);
    expect(await remaining(code)).toBe(1);
    at(480);
    expect(await remaining(code)).toBe(0);
    at(9999);
    expect(await remaining(code)).toBe(0);
  });

  it("starts the next game with a full, running clock", async () => {
    const code = await createGame(3);
    at(100);
    await store.togglePause(code, session("Ann"));
    await store.resetGame(code, session("Ann"));

    at(200);
    await store.startGame(code, session("Ann"));
    expect((await readLobby(code)).isPaused).toBe(false);
    expect(await remaining(code)).toBe(480);
  });
});

describe("simultaneous updates", () => {
  it("keeps every player when a full lobby joins at once", async () => {
    const code = await createLobby(1);
    const guests = PLAYER_NAMES.slice(1);

    const results = await Promise.all(
      guests.map((name) => store.joinLobby(code, name, session(name))),
    );

    expect(results.filter((r) => "error" in r)).toEqual([]);
    const lobby = await readLobby(code);
    expect(names(lobby).sort()).toEqual([...PLAYER_NAMES].sort());
    expect(lobby.version).toBe(guests.length);
  });

  it("gives the last seat to only one of two players", async () => {
    const code = await createLobby(11);

    const results = await Promise.all(
      ["Yan", "Zed"].map((name) => store.joinLobby(code, name, session(name))),
    );

    expect(results.filter((r) => "error" in r)).toEqual([
      { error: "Lobby is full" },
    ]);
    expect((await readLobby(code)).players).toHaveLength(12);
  });

  it("leaves exactly one host when the host and their successor both leave", async () => {
    const code = await createLobby(4);

    await Promise.all(
      ["Ann", "Bob"].map((name) => store.leaveLobby(code, session(name))),
    );

    const lobby = await readLobby(code);
    expect(names(lobby)).toEqual(["Cy", "Dee"]);
    expect(hosts(lobby)).toEqual(["Cy"]);
  });

  it("never leaves a player without a card when they join as the game starts", async () => {
    const code = await createLobby(3);

    const [, joined] = await Promise.all([
      store.startGame(code, session("Ann")),
      store.joinLobby(code, "Dee", session("Dee")),
    ]);

    const lobby = await readLobby(code);
    expect(lobby.status).toBe("IN_PROGRESS");
    expect(names(lobby).includes("Dee")).toBe(!("error" in joined));
    expect(lobby.players.every((p) => typeof p.isSpy === "boolean")).toBe(true);
  });
});
