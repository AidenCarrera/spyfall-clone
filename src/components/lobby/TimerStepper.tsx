import { motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { MAX_TIMER_MINUTES, MIN_TIMER_MINUTES } from "@/lib/game-rules";

const stepClassName =
  "flex size-8 items-center justify-center rounded-lg text-ink-200 transition-[background-color,color,transform] duration-150 hover:bg-white/8 hover:text-white active:scale-90 disabled:pointer-events-none disabled:opacity-35 sm:size-9";

interface TimerStepperProps {
  labelledBy: string;
  minutes: number;
  onChange: (minutes: number) => void;
}

export function TimerStepper({
  labelledBy,
  minutes,
  onChange,
}: TimerStepperProps) {
  return (
    <fieldset
      aria-labelledby={labelledBy}
      className="flex shrink-0 items-center rounded-xl border border-white/10 bg-ink-950/60 p-1 shadow-[inset_0_2px_6px_rgb(0_0_0/0.4)]"
    >
      <button
        type="button"
        aria-label="Decrease timer"
        disabled={minutes <= MIN_TIMER_MINUTES}
        onClick={() => onChange(minutes - 1)}
        className={stepClassName}
      >
        <Minus className="size-4" strokeWidth={3} />
      </button>
      <span
        aria-live="polite"
        className="w-9 overflow-hidden text-center font-mono text-xl font-bold tabular-nums text-brass-300 sm:w-11"
      >
        <motion.span
          key={minutes}
          className="inline-block"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 600, damping: 26 }}
        >
          {minutes}
        </motion.span>
      </span>
      <button
        type="button"
        aria-label="Increase timer"
        disabled={minutes >= MAX_TIMER_MINUTES}
        onClick={() => onChange(minutes + 1)}
        className={stepClassName}
      >
        <Plus className="size-4" strokeWidth={3} />
      </button>
    </fieldset>
  );
}
