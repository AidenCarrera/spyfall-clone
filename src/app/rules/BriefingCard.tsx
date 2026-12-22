import type { ReactNode } from "react";
import { MapPin } from "lucide-react";
import { SpyMark } from "@/components/SpyMark";
import { cn } from "@/lib/ui";

interface BriefingCardProps {
  tone: "agent" | "spy";
  title: string;
  children: ReactNode;
}

/** A bulleted list of advice, styled like the card of the role it is for. */
export function BriefingCard({ tone, title, children }: BriefingCardProps) {
  const isSpy = tone === "spy";
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl p-6 shadow-[0_24px_48px_-24px_rgb(0_0_0/0.9)] sm:p-7",
        isSpy
          ? "bg-ink-900 text-ink-200 ring-1 ring-crimson-500/35"
          : "paper-stock text-ink-800",
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-2 rounded-xl border",
          isSpy ? "border-crimson-500/25" : "border-ink-900/15",
        )}
      />
      <div className="relative">
        <h3
          className={cn(
            "flex items-center gap-3 font-display text-2xl font-extrabold uppercase tracking-[0.04em]",
            isSpy ? "text-crimson-300" : "text-ink-900",
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "flex size-9 shrink-0 items-center justify-center rounded-full ring-1",
              isSpy
                ? "bg-crimson-500/15 text-crimson-400 ring-crimson-400/30"
                : "bg-crimson-600/10 text-crimson-600 ring-crimson-600/25",
            )}
          >
            {isSpy ? (
              <SpyMark className="size-5" />
            ) : (
              <MapPin className="size-4.5" strokeWidth={2.5} />
            )}
          </span>
          {title}
        </h3>
        <ul
          className={cn(
            "mt-4 space-y-2 pl-5 leading-relaxed [&>li]:list-disc [&>li]:pl-1",
            isSpy ? "marker:text-crimson-400" : "marker:text-crimson-600",
          )}
        >
          {children}
        </ul>
      </div>
    </div>
  );
}
