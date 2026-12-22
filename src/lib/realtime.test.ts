import { expect, it, vi } from "vitest";

const { trigger } = vi.hoisted(() => {
  // Read once when realtime.ts loads, so these must be set before the import.
  process.env.PUSHER_APP_ID = "test";
  process.env.PUSHER_SECRET = "test";
  process.env.NEXT_PUBLIC_PUSHER_KEY = "test";
  process.env.NEXT_PUBLIC_PUSHER_CLUSTER = "test";
  return { trigger: vi.fn() };
});

vi.mock("pusher", () => ({
  default: class {
    trigger = trigger;
  },
}));
vi.mock("next/server", () => ({ after: (task: () => unknown) => task() }));

import { createGame, readLobby } from "@/test/helpers";

// The channel is public, so a spy could read anything sent on it.
it("broadcasts only the lobby version when a game starts", async () => {
  const code = await createGame(3);

  expect(trigger).toHaveBeenLastCalledWith(`lobby-${code}`, "changed", {
    v: (await readLobby(code)).version,
  });
});
