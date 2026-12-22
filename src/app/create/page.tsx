import type { Metadata } from "next";
import { FormScreen } from "@/components/FormScreen";
import { CreateForm } from "./CreateForm";

export const metadata: Metadata = {
  title: "Create Game",
  description:
    "Create a private Spyfall room and invite friends with a shareable game code.",
  alternates: { canonical: "/create" },
  robots: { index: false, follow: true },
};

export default function CreatePage() {
  return (
    <FormScreen title="Create Game">
      <CreateForm />
    </FormScreen>
  );
}
