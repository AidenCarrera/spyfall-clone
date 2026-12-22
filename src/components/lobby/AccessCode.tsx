import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, Link as LinkIcon } from "lucide-react";
import { Card } from "@/components/Card";
import { cn, stagger } from "@/lib/ui";

interface CopyButtonProps {
  label: string;
  icon: ReactNode;
  getText: () => string;
}

function CopyButton({ label, icon, getText }: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(getText());
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        className={cn(
          "inline-flex h-10 select-none items-center justify-center rounded-full border px-4 text-sm font-medium transition-colors duration-200",
          isCopied
            ? "border-brass-400/50 bg-brass-400/12 text-brass-300"
            : "border-white/10 bg-white/4 text-ink-200 hover:border-white/20 hover:bg-white/8 hover:text-white",
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isCopied ? "copied" : "idle"}
            className="flex items-center gap-1.5 [&>svg]:size-4"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.14 }}
          >
            {isCopied ? <Check strokeWidth={3} /> : icon}
            {isCopied ? "Copied!" : label}
          </motion.span>
        </AnimatePresence>
      </button>
      <span aria-live="polite" className="sr-only">
        {isCopied && "Copied!"}
      </span>
    </>
  );
}

export function AccessCode({ code }: { code: string }) {
  return (
    <Card className="text-center">
      <p className="eyebrow">Access Code</p>

      <p className="sr-only">{code}</p>
      <div
        aria-hidden="true"
        className="mt-4 flex justify-center gap-1.5 sm:gap-2"
      >
        {code.split("").map((char, index) => (
          <span
            key={index}
            style={stagger(index, 65)}
            className="relative flex h-15 w-10 animate-flap-in items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-ink-700 font-mono text-[1.75rem] font-bold text-brass-300 shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_8px_16px_-8px_rgb(0_0_0/0.9)] [text-shadow:0_0_14px_rgb(245_195_91/0.22)] sm:h-18 sm:w-12 sm:text-4xl"
          >
            {char}
          </span>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <CopyButton label="Copy Code" icon={<Copy />} getText={() => code} />
        <CopyButton
          label="Copy Invite Link"
          icon={<LinkIcon />}
          getText={() => `${window.location.origin}/join?code=${code}`}
        />
      </div>
    </Card>
  );
}
