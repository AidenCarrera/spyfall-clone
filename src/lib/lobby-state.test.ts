import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchLobbyState,
  getServerTime,
  LobbyAccessError,
} from "./lobby-state";

const respondWith = (status: number, body: object) =>
  vi.stubGlobal("fetch", async () => Response.json(body, { status }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("fetchLobbyState", () => {
  it.each([401, 403, 404])("treats a %i as final", async (status) => {
    respondWith(status, { error: "No" });

    const error = await fetchLobbyState("ABC123").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(LobbyAccessError);
    expect(error).toMatchObject({ status, message: "No" });
  });

  // Otherwise one failed poll would replace a running game with an error.
  it("treats a server failure as temporary", async () => {
    respondWith(500, { error: "Oops" });

    const error = await fetchLobbyState("ABC123").catch((e: unknown) => e);
    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(LobbyAccessError);
  });

  it("follows the server's clock, ignoring network jitter", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: 0 });
    const receive = (serverTime: number) => {
      respondWith(200, { lobby: { serverTime } });
      return fetchLobbyState("ABC123");
    };

    await receive(90_000);
    expect(getServerTime()).toBe(90_000);
    await receive(90_400);
    expect(getServerTime()).toBe(90_000);
    await receive(95_000);
    expect(getServerTime()).toBe(95_000);
  });
});
