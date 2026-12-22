import { useEffect, useState } from "react";
import { getSecondsRemaining } from "@/lib/game-timer";
import { getServerTime, type ClientLobbyState } from "@/lib/lobby-state";

/** Seconds left in the running game, updated every second. */
export function useGameTimer(lobby: ClientLobbyState): number {
  const { timerDuration, timerStartTime, timerAccumulated } = lobby;
  const [secondsRemaining, setSecondsRemaining] = useState(() =>
    getSecondsRemaining(lobby, lobby.serverTime),
  );

  useEffect(() => {
    const timer = { timerDuration, timerStartTime, timerAccumulated };
    const tick = () =>
      setSecondsRemaining(getSecondsRemaining(timer, getServerTime()));

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [timerDuration, timerStartTime, timerAccumulated]);

  return secondsRemaining;
}
