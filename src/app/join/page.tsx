import type { Metadata } from "next";
import { Suspense } from "react";
import { FormScreen } from "@/components/FormScreen";
import { JoinForm } from "./JoinForm";

export const metadata: Metadata = {
  // Shown when an invite link is pasted into a chat.
  title: { absolute: "Join a Spyfall Game" },
  description:
    "Enter your name to join a private Spyfall game. It runs in your browser, with no ads, account, or download.",
  alternates: { canonical: "/join" },
  robots: { index: false, follow: true },
};

export default function JoinPage() {
  return (
    <FormScreen title="Join Game">
      {/* As tall as the form an invite link shows, so nothing shifts. */}
      <Suspense fallback={<div className="h-46" />}>
        <JoinForm />
      </Suspense>
    </FormScreen>
  );
}
