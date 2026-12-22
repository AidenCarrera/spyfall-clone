import type { Metadata } from "next";
import { Suspense } from "react";
import { FormScreen } from "@/components/FormScreen";
import { LoadingScreen } from "@/components/LoadingScreen";
import { JoinForm } from "./JoinForm";

export const metadata: Metadata = {
  title: "Join Game",
  description:
    "Join a private Spyfall game with your room code and start playing with friends.",
  alternates: { canonical: "/join" },
  robots: { index: false, follow: true },
};

export default function JoinPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <FormScreen title="Join Game">
        <JoinForm />
      </FormScreen>
    </Suspense>
  );
}
