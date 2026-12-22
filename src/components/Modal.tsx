import { useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/ui";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  ariaLabelledBy: string;
  className?: string;
  backdropClassName?: string;
  children: ReactNode;
}

export function Modal({ isOpen, ...dialogProps }: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen && <ModalDialog key="dialog" {...dialogProps} />}
    </AnimatePresence>
  );
}

function ModalDialog({
  onClose,
  ariaLabelledBy,
  className = "max-w-2xl",
  backdropClassName = "bg-ink-950/70",
  children,
}: Omit<ModalProps, "isOpen">) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // A modal <dialog> keeps focus inside and makes the page behind it inert. It
  // also returns focus to the opener, but only if closed before it is removed,
  // which a layout effect's cleanup is early enough for.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  // Portaled, because as an extra child it could shift its parent's layout.
  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={ariaLabelledBy}
      onCancel={(event) => {
        // Leave the closing to React, so the exit animation plays on Escape.
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 flex size-full max-h-none max-w-none items-end justify-center overflow-visible bg-transparent text-inherit backdrop:bg-transparent sm:items-center sm:p-4"
    >
      <motion.div
        aria-hidden="true"
        className={cn("absolute inset-0 backdrop-blur-sm", backdropClassName)}
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      />
      <motion.div
        className={cn(
          "relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-b-0 border-white/10 bg-ink-900 shadow-[0_-20px_60px_-20px_rgb(0_0_0/0.8)] before:pointer-events-none before:absolute before:inset-x-10 before:top-0 before:h-px before:bg-linear-to-r before:from-transparent before:via-white/25 before:to-transparent sm:max-h-[88vh] sm:rounded-2xl sm:border-b sm:shadow-[0_40px_80px_-24px_rgb(0_0_0/0.9)]",
          className,
        )}
        initial={{ opacity: 0, y: 48, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 32, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 36 }}
      >
        {children}
      </motion.div>
    </dialog>,
    document.body,
  );
}

interface ModalHeaderProps {
  id: string;
  title: string;
  icon: ReactNode;
  onClose: () => void;
  closeLabel: string;
}

export function ModalHeader({
  id,
  title,
  icon,
  onClose,
  closeLabel,
}: ModalHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/7 px-5 py-4 sm:px-6">
      <h2
        id={id}
        className="flex items-center gap-3 font-display text-2xl font-bold uppercase tracking-wider text-paper-50"
      >
        <span
          aria-hidden="true"
          className="flex size-9 items-center justify-center rounded-xl bg-brass-400/10 text-brass-400 ring-1 ring-brass-400/25 [&>svg]:size-5"
        >
          {icon}
        </span>
        {title}
      </h2>
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="flex size-10 shrink-0 items-center justify-center rounded-xl text-ink-300 transition-colors hover:bg-white/6 hover:text-white"
      >
        <X className="size-5" />
      </button>
    </div>
  );
}
