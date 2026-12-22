import { CircleHelp } from "lucide-react";
import { cn } from "@/lib/ui";
import { HelpButton } from "./HelpButton";
import { Wordmark } from "./Wordmark";

interface GameHeaderProps {
  onLeave: () => void;
  className?: string;
}

export function GameHeader({ onLeave, className }: GameHeaderProps) {
  return (
    <header className={cn("flex items-center justify-between", className)}>
      <button
        type="button"
        onClick={onLeave}
        aria-label="Leave game"
        className="rounded-md transition-opacity hover:opacity-80"
      >
        <Wordmark className="text-[2rem]" />
      </button>
      <HelpButton className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 bg-white/4 pl-2.5 pr-3.5 text-sm font-medium text-ink-200 transition-colors hover:border-white/20 hover:bg-white/8 hover:text-white">
        <CircleHelp className="size-4 text-brass-400" />
        Help
      </HelpButton>
    </header>
  );
}
