import { SpyMark } from "@/components/SpyMark";
import { MAX_SPIES, MIN_SPIES } from "@/lib/game-rules";
import { cn } from "@/lib/ui";

const OPTIONS = Array.from(
  { length: MAX_SPIES - MIN_SPIES + 1 },
  (_, index) => MIN_SPIES + index,
);

export function SpyIcons({ count }: { count: number }) {
  return (
    <span className="flex items-center gap-1">
      <span className="sr-only">
        {count} {count === 1 ? "spy" : "spies"}
      </span>
      {Array.from({ length: count }, (_, index) => (
        <SpyMark key={index} className="size-6" />
      ))}
    </span>
  );
}

interface SpyCountPickerProps {
  labelledBy: string;
  spyCount: number;
  onChange: (spyCount: number) => void;
}

export function SpyCountPicker({
  labelledBy,
  spyCount,
  onChange,
}: SpyCountPickerProps) {
  return (
    <fieldset
      aria-labelledby={labelledBy}
      className="flex shrink-0 items-center gap-2"
    >
      {OPTIONS.map((count) => {
        const isSelected = spyCount === count;
        return (
          <button
            type="button"
            key={count}
            onClick={() => onChange(count)}
            aria-pressed={isSelected}
            className={cn(
              "flex h-11 items-center gap-2.5 rounded-xl border px-3 transition-[background-color,border-color,color,box-shadow,transform] duration-200 active:scale-95",
              isSelected
                ? "border-crimson-400/60 bg-crimson-500/15 text-crimson-400 shadow-[0_0_0_3px_rgb(217_43_57/0.12)]"
                : "border-white/12 bg-ink-950/40 text-ink-400 hover:border-white/20 hover:text-ink-200",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex size-3.5 items-center justify-center rounded-full border-2 transition-colors",
                isSelected ? "border-crimson-400" : "border-ink-400",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full bg-crimson-400 transition-transform duration-200",
                  isSelected ? "scale-100" : "scale-0",
                )}
              />
            </span>
            <SpyIcons count={count} />
          </button>
        );
      })}
    </fieldset>
  );
}
