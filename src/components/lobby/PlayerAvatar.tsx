import { cn } from "@/lib/ui";

const TINTS = [
  "bg-crimson-500/15 text-crimson-300 ring-crimson-400/30",
  "bg-brass-400/12 text-brass-300 ring-brass-400/30",
  "bg-[#5fb3a1]/15 text-[#8fd6c6] ring-[#5fb3a1]/30",
  "bg-[#8b8fd8]/15 text-[#b9bcf2] ring-[#8b8fd8]/30",
  "bg-[#d98a5f]/15 text-[#f0b492] ring-[#d98a5f]/30",
  "bg-[#9bb86b]/15 text-[#c3dc98] ring-[#9bb86b]/30",
];

/** Always the same color for the same name, on every player's screen. */
function tint(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) | 0;
  return TINTS[Math.abs(hash) % TINTS.length];
}

function initials(name: string) {
  const words = name.split(/\s+/).slice(0, 2);
  // Array.from keeps an emoji or other surrogate pair in one piece.
  return words
    .map((word) => Array.from(word)[0])
    .join("")
    .toUpperCase();
}

export function PlayerAvatar({ name }: { name: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl font-display text-lg font-bold ring-1",
        tint(name),
      )}
    >
      {initials(name)}
    </span>
  );
}
