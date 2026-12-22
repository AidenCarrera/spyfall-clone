import { Pause, Play, Square } from "lucide-react";
import { resetGameAction, togglePauseAction } from "@/app/actions";
import { Button } from "@/components/Button";
import { useConfirm } from "@/components/ConfirmDialog";
import { useGameTimer } from "@/hooks/useGameTimer";
import { toggleTimer } from "@/lib/game-timer";
import {
  getServerTime,
  type ClientLobbyState,
  type UpdateLobby,
} from "@/lib/lobby-state";
import { cn } from "@/lib/ui";

const LOW_TIME_SECONDS = 60;

const TONES = {
  running: {
    panel: "border-white/8",
    dot: "bg-crimson-400",
    time: "text-paper-50",
    bar: "bg-linear-to-r from-brass-500 to-brass-300",
  },
  low: {
    panel: "border-white/8",
    dot: "bg-crimson-400",
    time: "text-crimson-300",
    bar: "bg-crimson-500",
  },
  paused: {
    panel: "border-brass-400/30",
    dot: "bg-brass-400",
    time: "text-brass-300",
    bar: "bg-brass-400/70",
  },
  timeUp: {
    panel: "border-crimson-400/50 shadow-[0_0_48px_-12px_rgb(217_43_57/0.7)]",
    dot: "bg-crimson-400",
    time: "animate-pulse text-crimson-400",
    bar: "bg-crimson-500",
  },
};

function getTone(secondsRemaining: number, isPaused: boolean) {
  if (secondsRemaining === 0) return TONES.timeUp;
  if (isPaused) return TONES.paused;
  return secondsRemaining <= LOW_TIME_SECONDS ? TONES.low : TONES.running;
}

function formatTime(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60]
    .map((part) => part.toString().padStart(2, "0"))
    .join(":");
}

interface TimerPanelProps {
  lobby: ClientLobbyState;
  updateLobby: UpdateLobby;
}

export function TimerPanel({ lobby, updateLobby }: TimerPanelProps) {
  const confirm = useConfirm();
  const secondsRemaining = useGameTimer(lobby);
  const { isPaused } = lobby;
  const isTimeUp = secondsRemaining === 0;
  const tone = getTone(secondsRemaining, isPaused);

  const togglePause = () =>
    updateLobby(
      () => togglePauseAction(lobby.code),
      (current) => ({ ...current, ...toggleTimer(current, getServerTime()) }),
    );

  const endGame = async () => {
    if (!isTimeUp) {
      const confirmed = await confirm({
        message: "Are you sure you want to end the game early?",
        confirmLabel: "End Game",
      });
      if (!confirmed) return;
    }

    await updateLobby(
      () => resetGameAction(lobby.code),
      (current) => ({ ...current, status: "LOBBY" }),
    );
  };

  return (
    <div
      className={cn(
        "relative animate-rise-in overflow-hidden rounded-2xl border bg-ink-850/90 p-4 pb-5 transition-[border-color,box-shadow] duration-500 sm:px-5",
        tone.panel,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h1 className="eyebrow flex items-center gap-2">
            <span aria-hidden="true" className="relative flex size-2">
              {!isPaused && !isTimeUp && (
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-crimson-400 opacity-70" />
              )}
              <span
                className={cn(
                  "relative inline-flex size-2 rounded-full",
                  tone.dot,
                )}
              />
            </span>
            Game in progress
          </h1>
          <p
            className={cn(
              "mt-1.5 flex flex-wrap items-baseline gap-x-2 font-mono text-4xl font-bold tabular-nums leading-none tracking-tight sm:text-5xl",
              tone.time,
            )}
          >
            {isTimeUp ? "TIME'S UP!" : formatTime(secondsRemaining)}{" "}
            {isPaused && (
              <span className="animate-pulse-soft text-sm font-semibold tracking-[0.15em] text-brass-400">
                (PAUSED)
              </span>
            )}
          </p>
        </div>

        {lobby.me.isHost && (
          <div className="flex items-center gap-2">
            {!isTimeUp && (
              <Button variant="secondary" size="sm" onClick={togglePause}>
                {isPaused ? (
                  <Play className="size-4 fill-current" />
                ) : (
                  <Pause className="size-4 fill-current" />
                )}
                {isPaused ? "Resume" : "Pause"}
              </Button>
            )}
            <Button variant="danger" size="sm" onClick={endGame}>
              <Square className="size-3.5 fill-current" />
              End Game
            </Button>
          </div>
        )}
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-1 bg-white/5"
      >
        <div
          className={cn(
            "h-full origin-left transition-[transform,background-color] duration-1000 ease-linear",
            tone.bar,
          )}
          style={{
            transform: `scaleX(${secondsRemaining / (lobby.timerDuration * 60)})`,
          }}
        />
      </div>
    </div>
  );
}
