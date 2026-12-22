import type { ClientLobbyState } from "./lobby-state";

type TimerState = Pick<
  ClientLobbyState,
  "timerDuration" | "timerStartTime" | "timerAccumulated" | "isPaused"
>;

/** Whole seconds left in the round, or null if the timer has not started. */
export function getSecondsRemaining(
  { timerDuration, timerStartTime, timerAccumulated, isPaused }: TimerState,
  serverNow: number,
): number | null {
  let elapsedMs = timerAccumulated ?? 0;
  if (!isPaused) {
    if (!timerStartTime) return null;
    elapsedMs += serverNow - timerStartTime;
  }

  return Math.max(0, Math.ceil((timerDuration * 60_000 - elapsedMs) / 1000));
}
