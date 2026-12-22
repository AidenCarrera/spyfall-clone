// What the browser knows about a lobby. The `store` import is type-only, so no
// server code reaches the client bundle.
import type { GameTimer } from "./game-timer";
import type { GameStatus, LobbySettings } from "./store";

export interface ClientPlayer {
  id: string;
  name: string;
  isHost: boolean;
}

export interface ClientLobbyState extends LobbySettings, GameTimer {
  code: string;
  status: GameStatus;
  players: ClientPlayer[];
  me: ClientPlayer & { role?: string; isSpy?: boolean };
  /** Missing for spies, who must never receive it. */
  location?: string;
  serverTime: number;
}

/**
 * Runs a server action on the lobby. The result of `optimisticUpdate` is shown
 * right away, and undone if the action fails.
 */
export type UpdateLobby = (
  action: () => Promise<{ error?: string }>,
  optimisticUpdate?: (lobby: ClientLobbyState) => ClientLobbyState,
) => Promise<void>;

export interface LobbyStateResponse {
  lobby?: ClientLobbyState;
  error?: string;
}

/**
 * The server refusing to show a lobby, which asking again will not change:
 * 401 without a session, 403 once kicked, 404 when the lobby is gone.
 */
export class LobbyAccessError extends Error {
  readonly status: number;

  constructor(message: string | undefined, status: number) {
    super(message);
    this.status = status;
  }
}

/** How far the server's clock is ahead of this device's, in milliseconds. */
let clockOffset: number | undefined;

/** The current time by the server's clock, as a device's own may be wrong. */
export function getServerTime(): number {
  return Date.now() + (clockOffset ?? 0);
}

function syncClock(serverTime: number) {
  const offset = serverTime - Date.now();
  // Smaller changes are network jitter, and would make the countdown stutter.
  if (clockOffset === undefined || Math.abs(offset - clockOffset) > 1000) {
    clockOffset = offset;
  }
}

export async function fetchLobbyState(code: string): Promise<ClientLobbyState> {
  const response = await fetch(`/api/lobby/${encodeURIComponent(code)}`);
  const { lobby, error } = (await response.json()) as LobbyStateResponse;

  if (lobby) {
    syncClock(lobby.serverTime);
    return lobby;
  }
  if (response.status < 500) throw new LobbyAccessError(error, response.status);
  throw new Error(error);
}
