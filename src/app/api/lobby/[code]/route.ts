import { LOBBY_CODE_PATTERN, normalizeLobbyCode } from "@/lib/lobby-code";
import type { ClientLobbyState, LobbyStateResponse } from "@/lib/lobby-state";
import { getSessionTokenHash } from "@/lib/session";
import { store } from "@/lib/store";

// `no-store` keeps CDNs and browsers from caching a polled response.
function lobbyStateResponse(body: LobbyStateResponse, status: number) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/lobby/[code]">,
) {
  try {
    const code = normalizeLobbyCode((await params).code);
    if (!LOBBY_CODE_PATTERN.test(code)) {
      return lobbyStateResponse({ error: "Invalid lobby code" }, 400);
    }

    const sessionTokenHash = await getSessionTokenHash(code);
    if (!sessionTokenHash) {
      return lobbyStateResponse({ error: "Session not found" }, 401);
    }

    const session = await store.getLobbyForSession(code, sessionTokenHash);
    if (session.error === "not_found") {
      return lobbyStateResponse({ error: "Lobby not found" }, 404);
    }
    if (session.error) {
      return lobbyStateResponse({ error: "Player not found in lobby" }, 403);
    }

    const { lobby, player: me } = session;
    const clientLobby: ClientLobbyState = {
      code: lobby.code,
      status: lobby.status,
      players: lobby.players.map(({ id, name, isHost }) => ({
        id,
        name,
        isHost,
      })),
      me: {
        id: me.id,
        name: me.name,
        isHost: me.isHost,
        role: me.role,
        isSpy: me.isSpy,
      },
      ...lobby.settings,
      isPaused: lobby.isPaused,
      timerStartTime: lobby.timerStartTime,
      timerAccumulated: lobby.timerAccumulated,
      serverTime: Date.now(),
    };

    // The spy must never receive the location, even though they are sent the
    // candidate list for the reference grid.
    if (lobby.status === "IN_PROGRESS" && !me.isSpy) {
      clientLobby.location = lobby.location;
    }

    return lobbyStateResponse({ lobby: clientLobby }, 200);
  } catch (error) {
    console.error("GET /api/lobby/[code] error:", error);
    return lobbyStateResponse({ error: "Failed to fetch lobby state." }, 500);
  }
}
