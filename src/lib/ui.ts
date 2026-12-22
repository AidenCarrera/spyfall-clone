import type { CSSProperties } from "react";

export { twMerge as cn } from "tailwind-merge";

/** Delays entrance animations so sibling elements cascade in. */
export function stagger(index: number, stepMs = 70): CSSProperties {
  return { animationDelay: `${index * stepMs}ms` };
}
