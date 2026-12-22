"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { createLobbyAction } from "@/app/actions";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";

interface FormState {
  name?: string;
  error?: string;
}

export function CreateForm() {
  const router = useRouter();

  const [state, createLobby, isPending] = useActionState(
    async (_previous: FormState, formData: FormData): Promise<FormState> => {
      const name = String(formData.get("name"));
      if (!name.trim()) return { name, error: "Please enter your name" };

      try {
        const result = await createLobbyAction(name);
        if (result.error) return { name, error: result.error };
        router.push(`/lobby/${result.code}`);
        return { name };
      } catch {
        return { name, error: "Failed to create lobby" };
      }
    },
    {},
  );

  return (
    <form action={createLobby} className="mt-7 space-y-6">
      <Input
        label="Your Name"
        name="name"
        placeholder="Enter your display name"
        defaultValue={state.name}
        error={isPending ? undefined : state.error}
        autoComplete="nickname"
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- the page's only field
        autoFocus
      />

      <Button
        type="submit"
        size="lg"
        fullWidth
        isPending={isPending}
        pendingLabel="Creating..."
      >
        Create Lobby
      </Button>
    </form>
  );
}
