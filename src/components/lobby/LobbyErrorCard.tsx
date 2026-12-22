import Link from "next/link";
import { TriangleAlert, UserX } from "lucide-react";
import { buttonClassName } from "@/components/Button";
import { Card } from "@/components/Card";

interface LobbyErrorCardProps {
  isKicked?: boolean;
  message: string;
}

export function LobbyErrorCard({ isKicked, message }: LobbyErrorCardProps) {
  const Icon = isKicked ? UserX : TriangleAlert;

  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <Card className="flex w-full max-w-sm animate-rise-in flex-col items-center text-center">
        <span
          aria-hidden="true"
          className="flex size-16 items-center justify-center rounded-2xl bg-crimson-500/12 text-crimson-400 ring-1 ring-crimson-400/30"
        >
          <Icon className="size-8" />
        </span>
        <h1 className="mt-5 font-display text-4xl font-extrabold uppercase tracking-wider text-paper-50">
          {isKicked ? "Kicked" : "Error"}
        </h1>
        {isKicked ? (
          <p className="mt-3 text-ink-300">
            You have been kicked from the lobby by the host.
          </p>
        ) : (
          <p role="alert" className="mt-3 text-crimson-300">
            {message}
          </p>
        )}
        <Link
          href="/"
          className={buttonClassName({ fullWidth: true, className: "mt-7" })}
        >
          Go Home
        </Link>
      </Card>
    </main>
  );
}
