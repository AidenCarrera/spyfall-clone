import { GameHeader } from "@/components/GameHeader";
import type { ClientLobbyState, UpdateLobby } from "@/lib/lobby-state";
import { LocationsReference } from "./LocationsReference";
import { RoleCard } from "./RoleCard";
import { TimerPanel } from "./TimerPanel";

interface GameViewProps {
  lobby: ClientLobbyState;
  updateLobby: UpdateLobby;
  onLeave: () => void;
}

export function GameView({ lobby, updateLobby, onLeave }: GameViewProps) {
  return (
    <main className="min-h-dvh px-4 pb-12 pt-4 text-ink-100 sm:pt-6">
      <div className="mx-auto w-full max-w-md lg:max-w-5xl">
        <GameHeader onLeave={onLeave} className="mb-6" />
        <TimerPanel lobby={lobby} updateLobby={updateLobby} />

        <div className="mt-8 grid gap-10 lg:grid-cols-[20rem_1fr] lg:items-start lg:gap-12">
          <div className="lg:sticky lg:top-6">
            <RoleCard lobby={lobby} />
          </div>
          <div className="animate-rise-in" style={{ animationDelay: "200ms" }}>
            <LocationsReference selectedLocations={lobby.selectedLocations} />
          </div>
        </div>
      </div>
    </main>
  );
}
