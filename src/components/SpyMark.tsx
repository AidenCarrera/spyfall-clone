import { cn } from "@/lib/ui";

export function SpyMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("spy-mark aspect-square shrink-0", className)}
    />
  );
}
