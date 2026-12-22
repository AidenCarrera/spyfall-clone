"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { leaveLobbyAction } from "@/app/actions";
import { useConfirm } from "@/components/ConfirmDialog";
import { GameView } from "@/components/game/GameView";
import { LoadingScreen } from "@/components/LoadingScreen";
import { LobbyErrorCard } from "@/components/lobby/LobbyErrorCard";
import { LobbyView } from "@/components/lobby/LobbyView";
import { useLobby } from "@/hooks/useLobby";
import type { UpdateLobby } from "@/lib/lobby-state";

export function LobbyClient({ code }: { code: string }) {
  const router = useRouter();
  const confirm = useConfirm();
  const [actionError, setActionError] = useState<string>();
  // Syncing stops while leaving, or the ended session would look like a lost
  // one and send the player to the join page.
  const [isLeaving, setIsLeaving] = useState(false);
  const { lobby, accessError, isDisconnected, mutate } = useLobby(
    isLeaving ? null : code,
  );

  const hasNoSession = accessError?.status === 401;
  useEffect(() => {
    if (hasNoSession) router.replace(`/join?code=${code}`);
  }, [code, hasNoSession, router]);

  /** Runs a server action. Its error, if any, is put on screen and returned. */
  const run = async (action: () => Promise<{ error?: string }>) => {
    const result = await action().catch(() => ({
      error: "Could not reach the server. Try again or refresh the page.",
    }));
    setActionError(result.error);
    return result.error;
  };

  const updateLobby: UpdateLobby = async (action, optimisticUpdate) => {
    try {
      await mutate(
        async (current) => {
          const error = await run(action);
          if (error) throw new Error(error);
          return current;
        },
        {
          optimisticData:
            optimisticUpdate &&
            ((_committed, displayed) => optimisticUpdate(displayed!)),
          populateCache: false,
          revalidate: false,
        },
      );
    } catch {
      // Already on screen, and SWR has undone the optimistic update.
    }
    // Awaited, so a caller stays pending until the new state is on screen.
    await mutate();
  };

  const leave = async () => {
    const confirmed = await confirm({
      message: "Are you sure you want to leave the lobby?",
      confirmLabel: "Leave",
    });
    if (!confirmed) return;

    setIsLeaving(true);
    if (await run(() => leaveLobbyAction(code))) setIsLeaving(false);
    else router.push("/");
  };

  if (accessError && !hasNoSession) {
    return (
      <LobbyErrorCard
        isKicked={accessError.status === 403}
        message={accessError.message}
      />
    );
  }
  if (!lobby || hasNoSession) {
    return isDisconnected ? (
      <LobbyErrorCard message="Lost connection to the lobby. Please try again." />
    ) : (
      <LoadingScreen />
    );
  }

  const View = lobby.status === "LOBBY" ? LobbyView : GameView;
  const notice =
    actionError ??
    (isDisconnected && "Lost connection to the lobby. Reconnecting...");

  return (
    <>
      {notice && (
        <p
          role="alert"
          className="sticky top-0 z-30 bg-crimson-900 px-4 py-2 text-center text-sm text-crimson-200"
        >
          {notice}
        </p>
      )}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={lobby.status}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <View lobby={lobby} updateLobby={updateLobby} onLeave={leave} />
        </motion.div>
      </AnimatePresence>
    </>
  );
}
