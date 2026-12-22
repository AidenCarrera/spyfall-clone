import { useTransition } from "react";
import { Play } from "lucide-react";
import { startGameAction } from "@/app/actions";
import { Button } from "@/components/Button";
import { useConfirm } from "@/components/ConfirmDialog";
import { MAX_SPIES, MIN_PLAYERS } from "@/lib/game-rules";
import type { ClientLobbyState, UpdateLobby } from "@/lib/lobby-state";

interface StartGameButtonProps {
  lobby: ClientLobbyState;
  updateLobby: UpdateLobby;
}

export function StartGameButton({ lobby, updateLobby }: StartGameButtonProps) {
  const confirm = useConfirm();
  const [isStarting, startTransition] = useTransition();
  const playerCount = lobby.players.length;

  const handleStart = async () => {
    if (playerCount === MIN_PLAYERS && lobby.spyCount === MAX_SPIES) {
      const confirmed = await confirm({
        message: `Starting with ${MAX_SPIES} spies and only ${MIN_PLAYERS} players is not recommended. Are you sure you want to proceed?`,
        confirmLabel: "Start Game",
        tone: "primary",
      });
      if (!confirmed) return;
    }

    startTransition(() => updateLobby(() => startGameAction(lobby.code)));
  };

  return (
    <Button
      fullWidth
      size="lg"
      onClick={handleStart}
      disabled={playerCount < MIN_PLAYERS}
      isPending={isStarting}
      pendingLabel="Starting..."
    >
      <Play className="size-5 fill-current" strokeWidth={2.5} />
      Start Game{" "}
      {playerCount < MIN_PLAYERS && (
        <span className="font-sans text-sm font-semibold normal-case tracking-normal">
          (Need {MIN_PLAYERS}+ players)
        </span>
      )}
    </Button>
  );
}
