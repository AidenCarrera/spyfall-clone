import { useState, type ReactNode } from "react";
import { MapPinned, Settings, SlidersHorizontal, Timer } from "lucide-react";
import { updateSettingsAction } from "@/app/actions";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { SpyMark } from "@/components/SpyMark";
import type { ClientLobbyState, UpdateLobby } from "@/lib/lobby-state";
import type { LobbySettings } from "@/lib/store";
import { cn } from "@/lib/ui";
import { EditLocationsModal } from "./EditLocationsModal";
import { SpyCountPicker, SpyIcons } from "./SpyCountPicker";
import { TimerStepper } from "./TimerStepper";

const TIMER_LABEL_ID = "timer-setting-label";
const SPIES_LABEL_ID = "spies-setting-label";

interface SettingRowProps {
  label: string;
  labelId?: string;
  icon: ReactNode;
  className?: string;
  children: ReactNode;
}

function SettingRow({
  label,
  labelId,
  icon,
  className,
  children,
}: SettingRowProps) {
  return (
    <div
      className={cn(
        "flex min-h-14 items-center justify-between gap-4 py-3 first:pt-0",
        className,
      )}
    >
      <span
        id={labelId}
        className="flex items-center gap-2.5 text-[0.95rem] font-medium text-ink-200"
      >
        <span
          aria-hidden="true"
          className="hidden text-ink-400 sm:flex *:size-4"
        >
          {icon}
        </span>
        {label}
      </span>
      {children}
    </div>
  );
}

interface GameSettingsProps {
  lobby: ClientLobbyState;
  updateLobby: UpdateLobby;
}

export function GameSettings({ lobby, updateLobby }: GameSettingsProps) {
  const [isEditingLocations, setIsEditingLocations] = useState(false);
  const { isHost } = lobby.me;

  const updateSettings = (settings: Partial<LobbySettings>) =>
    updateLobby(
      () => updateSettingsAction(lobby.code, settings),
      (current) => ({ ...current, ...settings }),
    );

  return (
    <Card title="Game Settings" icon={<SlidersHorizontal />}>
      <div className="divide-y divide-white/6">
        <SettingRow
          label="Timer Duration (mins)"
          labelId={TIMER_LABEL_ID}
          icon={<Timer />}
        >
          {isHost ? (
            <TimerStepper
              labelledBy={TIMER_LABEL_ID}
              minutes={lobby.timerDuration}
              onChange={(timerDuration) => updateSettings({ timerDuration })}
            />
          ) : (
            <span className="font-mono text-xl font-bold tabular-nums text-brass-300">
              {lobby.timerDuration} min
            </span>
          )}
        </SettingRow>

        <SettingRow label="Spies" labelId={SPIES_LABEL_ID} icon={<SpyMark />}>
          {isHost ? (
            <SpyCountPicker
              labelledBy={SPIES_LABEL_ID}
              spyCount={lobby.spyCount}
              onChange={(spyCount) => updateSettings({ spyCount })}
            />
          ) : (
            <span className="px-2 py-1 text-crimson-400">
              <SpyIcons count={lobby.spyCount} />
            </span>
          )}
        </SettingRow>

        <div className="flex flex-col gap-3 pt-3">
          <SettingRow
            label="Locations"
            icon={<MapPinned />}
            className="min-h-11 py-0"
          >
            <span
              className={cn(
                "font-mono tabular-nums text-brass-300",
                isHost
                  ? "rounded-full border border-brass-400/25 bg-brass-400/10 px-2.5 py-0.5 text-xs font-semibold"
                  : "text-xl font-bold",
              )}
            >
              {lobby.selectedLocations.length} selected
            </span>
          </SettingRow>

          {isHost && (
            <>
              <Button
                variant="secondary"
                fullWidth
                onClick={() => setIsEditingLocations(true)}
              >
                <Settings className="size-4" />
                Edit Locations
              </Button>

              <EditLocationsModal
                isOpen={isEditingLocations}
                onClose={() => setIsEditingLocations(false)}
                selectedLocations={lobby.selectedLocations}
                onSave={(selectedLocations) =>
                  updateSettings({ selectedLocations })
                }
              />
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
