import type { Metadata } from "next";
import { LobbyClient } from "./LobbyClient";

export const metadata: Metadata = {
  title: "Lobby",
  description: "A private Spyfall game lobby shared by invitation.",
  robots: { index: false, follow: false },
};

export default async function LobbyPage({
  params,
}: PageProps<"/lobby/[code]">) {
  const { code } = await params;
  return <LobbyClient code={code} />;
}
