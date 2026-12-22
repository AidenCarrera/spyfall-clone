import { useId, useState } from "react";
import useSWR from "swr";
import { fetchLobbyState, LobbyAccessError } from "@/lib/lobby-state";
import { useLobbyEvents } from "./useLobbyEvents";

/** Keeps a lobby in sync with the server. Pass null to stop. */
export function useLobby(code: string | null) {
  const [isRealtime, setIsRealtime] = useState(false);
  // Makes SWR's cache start afresh on every visit. Otherwise a player who joins
  // again is first shown the error that ended their last visit.
  const visitId = useId();

  const {
    data: lobby,
    error,
    mutate,
  } = useSWR(code ? [code, visitId] : null, ([code]) => fetchLobbyState(code), {
    refreshInterval: (latest) => {
      // With realtime nudges arriving, polling is only a safety net.
      if (isRealtime) return 60_000;
      return latest?.status === "IN_PROGRESS" ? 2000 : 4000;
    },
    shouldRetryOnError: (error) => !(error instanceof LobbyAccessError),
    errorRetryInterval: 2000,
  });

  // The server turning the player away is final. Any other error is a request
  // that failed, and `lobby` still holds the last known state.
  const accessError = error instanceof LobbyAccessError ? error : undefined;
  const isDisconnected = Boolean(error) && !accessError;

  useLobbyEvents(accessError ? null : code, mutate, setIsRealtime);

  return { lobby, accessError, isDisconnected, mutate };
}
