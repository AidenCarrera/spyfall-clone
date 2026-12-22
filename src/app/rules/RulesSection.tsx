import type { ReactNode } from "react";

interface RulesSectionProps {
  id: string;
  title: string;
  children: ReactNode;
}

export function RulesSection({ id, title, children }: RulesSectionProps) {
  return (
    <section
      aria-labelledby={id}
      className="relative py-12 before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-linear-to-r before:from-white/12 before:via-white/6 before:to-transparent"
    >
      <h2
        id={id}
        className="font-display text-4xl font-extrabold uppercase tracking-[0.03em] text-paper-50 sm:text-5xl"
      >
        {title}
      </h2>
      {children}
    </section>
  );
}
