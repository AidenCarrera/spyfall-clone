"use client";

import { useState, type ReactNode } from "react";
import { HelpModal } from "./HelpModal";

interface HelpButtonProps {
  className?: string;
  children: ReactNode;
}

export function HelpButton({ className, children }: HelpButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => setIsOpen(true)}
      >
        {children}
      </button>
      <HelpModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
