import { useId, type ComponentProps } from "react";
import { CircleAlert } from "lucide-react";
import { cn } from "@/lib/ui";

interface InputProps extends ComponentProps<"input"> {
  label: string;
  error?: string;
}

export function Input({ label, error, className, ...props }: InputProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="w-full">
      <label htmlFor={id} className="eyebrow mb-2 block">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "h-13 w-full rounded-xl border bg-ink-950/70 px-4 text-base text-paper-50 shadow-[inset_0_2px_6px_rgb(0_0_0/0.45)] outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-ink-400 hover:border-ink-500 focus:border-brass-400/80 focus:bg-ink-950 focus:shadow-[inset_0_2px_6px_rgb(0_0_0/0.45),0_0_0_4px_rgb(245_195_91/0.14)] focus-visible:outline-none",
          error ? "border-crimson-400/60" : "border-ink-600",
          className,
        )}
        {...props}
      />
      {error && (
        <p
          key={error}
          id={errorId}
          role="alert"
          className="mt-2 flex animate-shake items-center gap-1.5 text-sm text-crimson-300"
        >
          <CircleAlert className="size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
