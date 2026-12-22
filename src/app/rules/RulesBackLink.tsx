"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { BackLink } from "@/components/BackLink";
import { LOBBY_CODE_PATTERN } from "@/lib/lobby-code";

const homeLink = <BackLink href="/">Back to Spyfall</BackLink>;

function LobbyOrHomeLink() {
  // Set when the rules were opened from a lobby.
  const code = useSearchParams().get("code");
  if (!code || !LOBBY_CODE_PATTERN.test(code)) return homeLink;

  return <BackLink href={`/lobby/${code}`}>Return to lobby or game</BackLink>;
}

/** Reads `?code=` in the browser so the rules page itself can stay static. */
export function RulesBackLink() {
  return (
    <Suspense fallback={homeLink}>
      <LobbyOrHomeLink />
    </Suspense>
  );
}
