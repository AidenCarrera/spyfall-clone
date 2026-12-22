import { useEffect } from "react";
import Pusher from "pusher-js";
import { LOBBY_CHANGED_EVENT, lobbyChannelName } from "@/lib/lobby-code";

const PUSHER_KEY = process.env.NEXT_PUBLIC_PUSHER_KEY;
const PUSHER_CLUSTER = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;

/**
 * Calls `onChange` whenever a lobby may have changed, and reports whether such
 * nudges are currently being received. Both callbacks must be stable, since a
 * new identity reconnects. With realtime unconfigured or unreachable the
 * connection is never reported live, which leaves the caller polling.
 */
export function useLobbyEvents(
  code: string | null,
  onChange: () => void,
  onConnectionChange: (isConnected: boolean) => void,
) {
  useEffect(() => {
    if (!code || !PUSHER_KEY || !PUSHER_CLUSTER) return;

    const pusher = new Pusher(PUSHER_KEY, { cluster: PUSHER_CLUSTER });
    const channel = pusher.subscribe(lobbyChannelName(code));
    // Pusher passes the event payload to its handlers; `onChange` takes none.
    channel.bind(LOBBY_CHANGED_EVENT, () => onChange());
    // Fires on every (re)subscribe, so this refetch also covers any nudges
    // missed before subscribing or while disconnected.
    channel.bind("pusher:subscription_succeeded", () => {
      onConnectionChange(true);
      onChange();
    });
    pusher.connection.bind(
      "state_change",
      ({ current }: { current: string }) => {
        if (current !== "connected") onConnectionChange(false);
      },
    );

    // Hidden tabs give up their connection and catch up once visible again.
    const handleVisibilityChange = () => {
      if (document.hidden) pusher.disconnect();
      else pusher.connect();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      pusher.disconnect();
    };
  }, [code, onChange, onConnectionChange]);
}
