import { beforeEach, describe, expect, it, vi } from "vitest";
import { createLobby, readLobby, signInAs } from "@/test/helpers";
import { startGameAction, updateSettingsAction } from "./actions";

vi.mock("@/lib/ratelimit", () => ({ checkRateLimit: async () => true }));

type Settings = Parameters<typeof updateSettingsAction>[1];

let code: string;
beforeEach(async () => {
  code = await createLobby(3);
  await signInAs("Ann", code);
});

describe("updateSettingsAction", () => {
  it.each<{ reason: string; settings: Settings }>([
    { reason: "a timer below the minimum", settings: { timerDuration: 0 } },
    { reason: "a timer above the maximum", settings: { timerDuration: 61 } },
    { reason: "a fractional timer", settings: { timerDuration: 1.5 } },
    { reason: "no spies", settings: { spyCount: 0 } },
    { reason: "too many spies", settings: { spyCount: 3 } },
    { reason: "no locations", settings: { selectedLocations: [] } },
    {
      reason: "a repeated location",
      settings: { selectedLocations: ["Bank", "Bank"] },
    },
    {
      reason: "an unknown location",
      settings: { selectedLocations: ["Bank", "Atlantis"] },
    },
    {
      reason: "one bad value among good ones",
      settings: { timerDuration: 10, spyCount: 99 },
    },
    {
      // Actions are public endpoints, so callers can send any shape.
      reason: "fields that are not settings",
      settings: { timerDuration: 10, status: "IN_PROGRESS" } as Settings,
    },
  ])("rejects $reason", async ({ settings }) => {
    const before = await readLobby(code);

    expect(await updateSettingsAction(code, settings)).toEqual({
      error: expect.any(String),
    });
    expect(await readLobby(code)).toEqual(before);
  });

  it("saves valid settings and leaves the others alone", async () => {
    const before = (await readLobby(code)).settings;

    for (const settings of [
      { timerDuration: 1 },
      { timerDuration: 60, spyCount: 2 },
    ]) {
      expect(await updateSettingsAction(code, settings)).toEqual({
        success: true,
      });
    }

    expect((await readLobby(code)).settings).toEqual({
      ...before,
      timerDuration: 60,
      spyCount: 2,
    });
  });
});

it("startGameAction does not return the dealt game to the host, who may be the spy", async () => {
  expect(await startGameAction(code)).toEqual({ success: true });
  expect((await readLobby(code)).location).toBeDefined();
});
