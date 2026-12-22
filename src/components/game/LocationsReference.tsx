import { useState } from "react";
import { MapPinned } from "lucide-react";
import { ALL_LOCATIONS } from "@/lib/locations";
import { cn } from "@/lib/ui";

interface LocationsReferenceProps {
  selectedLocations: string[];
}

export function LocationsReference({
  selectedLocations,
}: LocationsReferenceProps) {
  const [crossedOff, setCrossedOff] = useState<string[]>([]);

  const locationsInPlay = ALL_LOCATIONS.map((l) => l.location).filter((name) =>
    selectedLocations.includes(name),
  );

  const toggleLocation = (name: string) => {
    setCrossedOff((current) =>
      current.includes(name)
        ? current.filter((other) => other !== name)
        : [...current, name],
    );
  };

  return (
    <section
      aria-labelledby="locations-reference-heading"
      className="space-y-4"
    >
      <h2
        id="locations-reference-heading"
        className="flex items-center gap-2.5 px-1 font-display text-2xl font-bold uppercase tracking-wider text-ink-100"
      >
        <MapPinned className="size-5 text-brass-400" />
        Locations Reference
      </h2>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 sm:gap-2">
        {locationsInPlay.map((name) => {
          const isCrossedOff = crossedOff.includes(name);

          return (
            <button
              type="button"
              key={name}
              aria-pressed={isCrossedOff}
              onClick={() => toggleLocation(name)}
              className={cn(
                "min-h-11 select-none rounded-lg border border-white/6 bg-ink-800/80 p-2 text-center text-sm leading-tight transition-[background-color,border-color,color,transform] duration-150 hover:border-white/15 hover:bg-ink-700 active:scale-[0.96]",
                isCrossedOff
                  ? "text-ink-400 line-through decoration-ink-400/60"
                  : "text-ink-300",
              )}
            >
              {name}
            </button>
          );
        })}
      </div>
    </section>
  );
}
