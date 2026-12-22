import { useState } from "react";
import { Check, MapPinned } from "lucide-react";
import { Button } from "@/components/Button";
import { Modal, ModalHeader } from "@/components/Modal";
import { LOCATION_PACKS } from "@/lib/locations";
import { cn } from "@/lib/ui";

interface LocationToggleProps {
  name: string;
  isSelected: boolean;
  onClick: () => void;
}

function LocationToggle({ name, isSelected, onClick }: LocationToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onClick}
      className={cn(
        "group flex min-h-12 items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97]",
        isSelected
          ? "border-brass-400/45 bg-brass-400/9 text-paper-50 shadow-[inset_0_0_0_1px_rgb(245_195_91/0.08)]"
          : "border-white/7 bg-ink-800/60 text-ink-300 hover:border-white/15 hover:bg-ink-800 hover:text-ink-100",
      )}
    >
      <span className="leading-tight">{name}</span>
      <span
        aria-hidden="true"
        className={cn(
          "flex size-5 shrink-0 items-center justify-center rounded-md border transition-all duration-150",
          isSelected
            ? "scale-100 border-brass-400 bg-brass-400 text-ink-950"
            : "scale-90 border-ink-500 bg-transparent text-transparent group-hover:border-ink-400",
        )}
      >
        <Check className="size-3.5" strokeWidth={3.5} />
      </span>
    </button>
  );
}

interface LocationEditorProps {
  selectedLocations: string[];
  onSave: (selectedLocations: string[]) => void;
  onClose: () => void;
}

function LocationEditor({
  selectedLocations,
  onSave,
  onClose,
}: LocationEditorProps) {
  const [selected, setSelected] = useState(() => new Set(selectedLocations));

  const setAll = (names: string[], isSelected: boolean) => {
    setSelected((current) => {
      const next = new Set(current);
      for (const name of names) {
        if (isSelected) next.add(name);
        else next.delete(name);
      }
      return next;
    });
  };

  return (
    <>
      <ModalHeader
        id="locations-modal-title"
        title="Edit Locations"
        icon={<MapPinned />}
        onClose={onClose}
        closeLabel="Close location editor"
      />

      <div className="flex-1 space-y-8 overflow-y-auto overscroll-contain px-4 pb-6 sm:px-6">
        {LOCATION_PACKS.map((pack) => {
          const names = pack.locations.map((l) => l.location);

          return (
            <div key={pack.name} className="space-y-3">
              <div className="sticky top-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b border-white/6 bg-ink-900/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
                <div className="flex items-center gap-3">
                  <h3 className="font-display text-xl font-bold uppercase tracking-wider text-brass-300">
                    {pack.name}
                  </h3>
                  <span className="rounded-full border border-white/10 bg-ink-800 px-2.5 py-0.5 font-mono text-xs tabular-nums text-ink-300">
                    {names.filter((name) => selected.has(name)).length} /{" "}
                    {names.length}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAll(names, true)}
                    className="rounded-lg border border-brass-400/25 bg-brass-400/10 px-3 py-1.5 text-xs font-semibold text-brass-300 transition-colors hover:border-brass-400/50 hover:bg-brass-400/20"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() => setAll(names, false)}
                    className="rounded-lg border border-crimson-400/25 bg-crimson-500/10 px-3 py-1.5 text-xs font-semibold text-crimson-300 transition-colors hover:border-crimson-400/50 hover:bg-crimson-500/20"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
                {names.map((name) => (
                  <LocationToggle
                    key={name}
                    name={name}
                    isSelected={selected.has(name)}
                    onClick={() => setAll([name], !selected.has(name))}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/7 bg-ink-950/40 p-4">
        {selected.size === 0 && (
          <p role="alert" className="mr-auto text-sm text-crimson-300">
            Select at least one location.
          </p>
        )}
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          disabled={selected.size === 0}
          onClick={() => {
            onSave([...selected]);
            onClose();
          }}
        >
          Save Changes ({selected.size})
        </Button>
      </div>
    </>
  );
}

interface EditLocationsModalProps extends LocationEditorProps {
  isOpen: boolean;
}

export function EditLocationsModal({
  isOpen,
  ...editorProps
}: EditLocationsModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={editorProps.onClose}
      ariaLabelledBy="locations-modal-title"
      className="max-w-5xl"
      backdropClassName="bg-ink-950/85"
    >
      {/* Mounted on each opening, so unsaved changes are never carried over. */}
      <LocationEditor {...editorProps} />
    </Modal>
  );
}
