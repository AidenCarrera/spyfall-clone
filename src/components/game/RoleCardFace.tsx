import { MapPin } from "lucide-react";
import {
  CardDivider,
  PaperFace,
  SpyFace,
  cardTitleSize,
} from "@/components/cards/PlayingCard";
import { SpyMark } from "@/components/SpyMark";
import type { ClientLobbyState } from "@/lib/lobby-state";
import { cn } from "@/lib/ui";

const labelClassName =
  "font-mono text-[max(0.6875rem,3.6cqw)] font-semibold uppercase tracking-[0.2em]";

function SpyRole() {
  return (
    <SpyFace>
      <div className="card-glint" />
      <div className="absolute inset-[11%] flex flex-col items-center justify-center text-center">
        <SpyMark className="w-[36%] text-crimson-500 drop-shadow-[0_0_6cqw_rgb(217_43_57/0.55)]" />
        <p className="mt-[4cqw] font-stencil text-[21cqw] font-black uppercase leading-[0.85] tracking-[0.04em] text-crimson-400">
          Spy
        </p>
        <CardDivider className="my-[6cqw] text-crimson-500" />
        <p className={cn(labelClassName, "text-ink-300")}>Location</p>
        <p className="mt-[1.5cqw] font-display text-[11cqw] font-bold leading-none tracking-[0.25em] text-paper-100">
          ????
        </p>
      </div>
    </SpyFace>
  );
}

function LocationRole({ role, location }: { role: string; location: string }) {
  return (
    <PaperFace>
      <div className="card-glint" />
      <div className="absolute inset-[11%] flex flex-col items-center justify-center text-center">
        <span className="flex aspect-square w-[20%] items-center justify-center rounded-full bg-crimson-600/10 text-crimson-600 ring-[0.6cqw] ring-crimson-600/25">
          <MapPin className="w-1/2" strokeWidth={2.25} />
        </span>
        <p
          className={cn(
            cardTitleSize(role, "role"),
            "mt-[5cqw] text-balance font-display font-extrabold uppercase leading-[0.92] tracking-[0.02em] text-ink-900",
          )}
        >
          {role}
        </p>
        <CardDivider className="my-[6cqw] text-ink-900" />
        <p className={cn(labelClassName, "text-paper-500")}>Location</p>
        <p
          className={cn(
            cardTitleSize(location, "location"),
            "mt-[1.5cqw] text-balance font-display font-bold uppercase leading-[0.95] tracking-[0.03em] text-crimson-700",
          )}
        >
          {location}
        </p>
      </div>
    </PaperFace>
  );
}

/** What a player sees once they turn their card over. */
export function RoleCardFace({ lobby }: { lobby: ClientLobbyState }) {
  if (lobby.me.isSpy) return <SpyRole />;
  return (
    <LocationRole role={lobby.me.role ?? ""} location={lobby.location ?? ""} />
  );
}
