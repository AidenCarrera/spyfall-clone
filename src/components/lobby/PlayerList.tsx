import { AnimatePresence, motion } from "motion/react";
import { Crown, UserPlus, Users, UserX } from "lucide-react";
import { kickPlayerAction, promoteHostAction } from "@/app/actions";
import { Card } from "@/components/Card";
import { useConfirm } from "@/components/ConfirmDialog";
import { MIN_PLAYERS } from "@/lib/game-rules";
import type {
  ClientLobbyState,
  ClientPlayer,
  UpdateLobby,
} from "@/lib/lobby-state";
import { cn } from "@/lib/ui";
import { PlayerAvatar } from "./PlayerAvatar";

const hostActionClassName =
  "inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 bg-white/4 px-2.5 text-xs font-semibold transition-colors [&>svg]:size-3.5";

interface PlayerListProps {
  lobby: ClientLobbyState;
  updateLobby: UpdateLobby;
}

export function PlayerList({ lobby, updateLobby }: PlayerListProps) {
  const confirm = useConfirm();
  const { me, players } = lobby;

  const promote = async (player: ClientPlayer) => {
    const confirmed = await confirm({
      message: `Are you sure you want to make ${player.name} the host? You will lose host privileges.`,
      confirmLabel: "Make Host",
      tone: "primary",
    });
    if (!confirmed) return;

    await updateLobby(
      () => promoteHostAction(lobby.code, player.id),
      (current) => ({
        ...current,
        players: current.players.map((p) => ({
          ...p,
          isHost: p.id === player.id,
        })),
        me: { ...current.me, isHost: false },
      }),
    );
  };

  const kick = async (player: ClientPlayer) => {
    const confirmed = await confirm({
      message: `Are you sure you want to kick ${player.name}?`,
      confirmLabel: "Kick",
    });
    if (!confirmed) return;

    await updateLobby(
      () => kickPlayerAction(lobby.code, player.id),
      (current) => ({
        ...current,
        players: current.players.filter((p) => p.id !== player.id),
      }),
    );
  };

  const others = players
    .filter((p) => p.id !== me.id)
    .sort((a, b) => a.name.localeCompare(b.name));
  const emptySeats = Math.max(0, MIN_PLAYERS - players.length);

  return (
    <Card title={`Players (${players.length})`} icon={<Users />}>
      <ul className="relative space-y-2">
        <AnimatePresence initial={false} mode="popLayout">
          {[me, ...others].map((player) => {
            const isMe = player === me;
            return (
              <motion.li
                key={player.id}
                layout
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: -24, transition: { duration: 0.2 } }}
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
                className={cn(
                  "flex flex-wrap items-center gap-x-3 gap-y-2.5 rounded-xl border p-2.5 pr-3",
                  isMe
                    ? "border-brass-400/25 bg-brass-400/6"
                    : "border-white/6 bg-ink-800/70",
                )}
              >
                <PlayerAvatar name={player.name} />

                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <span
                    className={cn(
                      "truncate font-semibold",
                      isMe ? "text-brass-200" : "text-ink-100",
                    )}
                  >
                    {player.name}
                  </span>
                  {isMe && (
                    <span className="shrink-0 text-sm text-ink-400">(You)</span>
                  )}
                  {player.isHost && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-brass-400/15 px-1.5 py-0.5 font-mono text-[0.6875rem] font-bold tracking-[0.12em] text-brass-300 ring-1 ring-brass-400/30">
                      <Crown className="size-3" />
                      HOST
                    </span>
                  )}
                </div>

                {me.isHost && !isMe && (
                  <div className="flex shrink-0 gap-1.5 max-sm:basis-full max-sm:pl-13">
                    <button
                      type="button"
                      onClick={() => promote(player)}
                      className={cn(
                        hostActionClassName,
                        "text-ink-200 hover:border-brass-400/40 hover:bg-brass-400/10 hover:text-brass-300",
                      )}
                    >
                      <Crown />
                      Make Host
                    </button>
                    <button
                      type="button"
                      onClick={() => kick(player)}
                      className={cn(
                        hostActionClassName,
                        "text-ink-300 hover:border-crimson-400/40 hover:bg-crimson-500/10 hover:text-crimson-300",
                      )}
                    >
                      <UserX />
                      Kick
                    </button>
                  </div>
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>

        {Array.from({ length: emptySeats }, (_, index) => (
          <li
            key={`empty-${index}`}
            aria-hidden="true"
            className="flex items-center gap-3 rounded-xl border border-dashed border-white/10 p-2.5"
          >
            <span className="flex size-10 items-center justify-center rounded-xl border border-dashed border-white/15 text-ink-500">
              <UserPlus className="size-4" />
            </span>
            <span className="h-2.5 w-24 animate-pulse-soft rounded-full bg-white/6" />
          </li>
        ))}
      </ul>
    </Card>
  );
}
