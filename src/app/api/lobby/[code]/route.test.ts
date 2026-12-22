import { describe, expect, it } from "vitest";
import type { LobbyStateResponse } from "@/lib/lobby-state";
import { store } from "@/lib/store";
import {
  createGame,
  PLAYER_NAMES,
  readLobby,
  session,
  signInAs,
} from "@/test/helpers";
import { GET } from "./route";

async function fetchAs(name: string, code: string) {
  await signInAs(name, code);
  const response = await GET(new Request("http://localhost"), {
    params: Promise.resolve({ code }),
  });
  const text = await response.text();
  return {
    status: response.status,
    text,
    body: JSON.parse(text) as LobbyStateResponse,
  };
}

/** Checks what every player receives against the secrets held in the store. */
async function expectSecretsKept(code: string) {
  const stored = await readLobby(code);
  const location = stored.location!;
  expect(location).toBeTruthy();
  expect(stored.players.filter((p) => p.isSpy)).toHaveLength(2);

  for (const player of stored.players) {
    const { status, body } = await fetchAs(player.name, code);
    expect(status).toBe(200);
    const { selectedLocations, ...visible } = body.lobby!;

    if (player.isSpy) {
      // Search the raw response, so a leak under any field name is caught. The
      // candidate list is the one place the location may appear, and it must
      // be the full list the host picked.
      expect(JSON.stringify(visible)).not.toContain(location);
      expect(visible).not.toHaveProperty("location");
      expect(selectedLocations).toEqual(stored.settings.selectedLocations);
      expect(visible.me).toMatchObject({ isSpy: true });
      expect(visible.me).not.toHaveProperty("role");
    } else {
      expect(visible.location).toBe(location);
      expect(visible.me).toMatchObject({ isSpy: false, role: player.role });
    }

    // Nobody learns who the spies are, or what anyone else was dealt.
    for (const other of visible.players) {
      expect(Object.keys(other).sort()).toEqual(["id", "isHost", "name"]);
    }
  }
}

describe("GET /api/lobby/[code]", () => {
  it("never sends the location to a spy at any point in a game", async () => {
    const code = await createGame(6, 2);
    await expectSecretsKept(code);

    await store.togglePause(code, session("Ann"));
    await expectSecretsKept(code);

    await store.togglePause(code, session("Ann"));
    await expectSecretsKept(code);
  });

  it("never sends the location to a spy who is host", async () => {
    const code = await createGame(6, 2);
    // Everyone ahead of the first spy leaves, which makes that spy the host.
    const { players } = await readLobby(code);
    const firstSpy = players.findIndex((p) => p.isSpy);
    for (const { name } of players.slice(0, firstSpy)) {
      await store.leaveLobby(code, session(name));
    }

    expect((await readLobby(code)).players[0]).toMatchObject({
      isHost: true,
      isSpy: true,
    });
    await expectSecretsKept(code);
  });

  it("sends no secrets to anyone once the game is reset", async () => {
    const code = await createGame(6, 2);
    await store.resetGame(code, session("Ann"));

    for (const name of PLAYER_NAMES.slice(0, 6)) {
      const { body } = await fetchAs(name, code);
      expect(body.lobby).not.toHaveProperty("location");
      expect(body.lobby!.me).not.toHaveProperty("role");
      expect(body.lobby!.me).not.toHaveProperty("isSpy");
    }
  });

  it("sends nothing about the lobby to someone who is not in it", async () => {
    const code = await createGame(4);
    await store.leaveLobby(code, session("Dee"));

    for (const name of ["Dee", "stranger"]) {
      const { status, body } = await fetchAs(name, code);
      expect(status).toBe(403);
      expect(body).toEqual({ error: "Player not found in lobby" });
    }
  });
});
