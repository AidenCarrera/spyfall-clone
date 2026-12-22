import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/ui";

interface CardProps {
  title?: string;
  icon?: ReactNode;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

export function Card({ title, icon, className, style, children }: CardProps) {
  return (
    <div
      style={style}
      className={cn(
        "relative rounded-2xl border border-white/8 bg-ink-850/90 p-5 shadow-[inset_0_1px_0_rgb(255_255_255/0.05),0_24px_48px_-24px_rgb(0_0_0/0.9)] before:pointer-events-none before:absolute before:inset-x-6 before:top-0 before:h-px before:bg-linear-to-r before:from-transparent before:via-white/20 before:to-transparent sm:p-6",
        className,
      )}
    >
      {title && (
        <h2 className="mb-5 flex items-center gap-2.5 font-display text-xl font-bold uppercase tracking-[0.06em] text-paper-100">
          <span
            aria-hidden="true"
            className="flex size-7 items-center justify-center rounded-lg bg-brass-400/10 text-brass-400 ring-1 ring-brass-400/20 [&>svg]:size-4"
          >
            {icon}
          </span>
          {title}
        </h2>
      )}
      {children}
    </div>
  );
}
