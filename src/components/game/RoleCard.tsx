import { useState, type PointerEvent } from "react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import { Eye, EyeOff } from "lucide-react";
import { CardBack } from "@/components/cards/PlayingCard";
import type { ClientLobbyState } from "@/lib/lobby-state";
import { cn } from "@/lib/ui";
import { RoleCardFace } from "./RoleCardFace";

export function RoleCard({ lobby }: { lobby: ClientLobbyState }) {
  const reduceMotion = useReducedMotion();
  const [isRevealed, setIsRevealed] = useState(false);
  // Outlasts `isRevealed`, so the face stays on the card while it flips back.
  const [isFaceUpMounted, setIsFaceUpMounted] = useState(false);
  const tiltX = useSpring(0, { stiffness: 180, damping: 18 });
  const tiltY = useSpring(0, { stiffness: 180, damping: 18 });

  const reveal = () => {
    setIsFaceUpMounted(true);
    setIsRevealed(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    tiltX.set(-y * 10);
    tiltY.set(x * 14);
  };

  const resetTilt = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <section
      aria-labelledby="role-card-heading"
      className="flex flex-col items-center"
    >
      <h2 id="role-card-heading" className="eyebrow mb-4">
        Your Role
      </h2>

      <motion.div
        className="w-full max-w-68 perspective-distant sm:max-w-74"
        initial={{ opacity: 0, y: -48, rotate: -8, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 160, damping: 18, delay: 0.1 }}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
      >
        <motion.div
          className="transform-3d"
          style={{ rotateX: tiltX, rotateY: tiltY }}
        >
          <motion.div
            className="relative aspect-5/7 transform-3d"
            initial={false}
            animate={{ rotateY: isRevealed ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 22 }}
            onAnimationComplete={() => {
              if (!isRevealed) setIsFaceUpMounted(false);
            }}
          >
            <button
              type="button"
              onClick={reveal}
              inert={isRevealed}
              className="group absolute inset-0 rounded-[7%/5%] backface-hidden"
            >
              <CardBack className="transition-[filter] duration-200 group-hover:brightness-110">
                <span className="absolute inset-x-0 bottom-[11%] flex justify-center">
                  <span className="inline-flex animate-glow-pulse items-center gap-2 rounded-full bg-paper-100 px-4 py-2 font-display text-lg font-bold uppercase tracking-[0.08em] text-crimson-700 transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                    <Eye className="size-5" />
                    Tap to Reveal Role
                  </span>
                </span>
              </CardBack>
            </button>

            <div
              inert={!isRevealed}
              className="absolute inset-0 rotate-y-180 backface-hidden"
            >
              {isFaceUpMounted && <RoleCardFace lobby={lobby} />}
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      <button
        type="button"
        onClick={() => setIsRevealed(false)}
        inert={!isRevealed}
        className={cn(
          "mt-5 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm text-ink-400 underline-offset-4 transition-[color,opacity] duration-200 hover:text-ink-100 hover:underline",
          !isRevealed && "opacity-0",
        )}
      >
        <EyeOff className="size-4" />
        Hide Role
      </button>
    </section>
  );
}
