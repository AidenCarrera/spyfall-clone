import { cn, stagger } from "@/lib/ui";

const LETTERS = "SPYFALL".split("");

interface WordmarkProps {
  className?: string;
  animated?: boolean;
  /** What screen readers and crawlers read in place of the drawn letters. */
  label?: string;
}

export function Wordmark({
  className,
  animated = false,
  label = "Spyfall",
}: WordmarkProps) {
  return (
    <span
      className={cn(
        "inline-block font-stencil font-black uppercase tracking-[0.015em]",
        className,
        "leading-[0.85]",
      )}
    >
      <span className="sr-only">{label}</span>
      <span
        aria-hidden="true"
        className="inline-flex [text-shadow:0_0.06em_0_rgb(0_0_0/0.45)]"
      >
        {animated ? (
          // Drawn with CSS. As text, crawlers would read the name twice, because
          // they don't skip aria-hidden content.
          LETTERS.map((letter, index) => (
            <span
              key={index}
              data-letter={letter}
              className={cn(
                "inline-block animate-letter-drop before:content-[attr(data-letter)]",
                index < 3 ? "text-paper-100" : "text-crimson-500",
              )}
              style={stagger(index, 60)}
            />
          ))
        ) : (
          <>
            <span className="text-paper-100">SPY</span>
            <span className="text-crimson-500">FALL</span>
          </>
        )}
      </span>
    </span>
  );
}
