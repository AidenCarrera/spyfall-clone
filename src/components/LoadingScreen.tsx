import { CardBack } from "@/components/cards/PlayingCard";

export function LoadingScreen() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <div className="flex flex-col items-center gap-6">
        <div aria-hidden="true" className="w-16 animate-flip-loop">
          <CardBack />
        </div>
        <output className="eyebrow animate-pulse-soft">Loading...</output>
      </div>
    </main>
  );
}
