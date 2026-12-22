export interface GameTimer {
  isPaused: boolean;
  /** Server time when the timer last started running. Unset while paused. */
  timerStartTime?: number;
  /** Milliseconds that had already elapsed by then. */
  timerAccumulated?: number;
}

/** Whole seconds left in a round of `timerDuration` minutes. */
export function getSecondsRemaining(
  {
    timerDuration,
    timerStartTime,
    timerAccumulated = 0,
  }: Partial<GameTimer> & { timerDuration: number },
  serverNow: number,
): number {
  const runningMs = timerStartTime ? serverNow - timerStartTime : 0;
  const remainingMs = timerDuration * 60_000 - timerAccumulated - runningMs;
  return Math.max(0, Math.ceil(remainingMs / 1000));
}

/**
 * Pauses a running timer or resumes a paused one. The server and the UI share
 * this, so the clock does not jump when the server confirms a pause.
 */
export function toggleTimer(
  { isPaused, timerStartTime, timerAccumulated = 0 }: GameTimer,
  serverNow: number,
): GameTimer {
  if (isPaused) {
    return { isPaused: false, timerStartTime: serverNow, timerAccumulated };
  }
  return {
    isPaused: true,
    timerStartTime: undefined,
    timerAccumulated:
      timerAccumulated + serverNow - (timerStartTime ?? serverNow),
  };
}
