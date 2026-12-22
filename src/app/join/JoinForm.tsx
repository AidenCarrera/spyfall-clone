"use client";

import { useActionState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { joinLobbyAction } from "@/app/actions";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { LOBBY_CODE_LENGTH, normalizeLobbyCode } from "@/lib/lobby-code";

interface FormState {
  code?: string;
  name?: string;
  error?: string;
}

export function JoinForm() {
  const router = useRouter();
  const inviteCode = normalizeLobbyCode(useSearchParams().get("code") ?? "");

  // The API only shows a lobby to its own players, and they can skip the form.
  useEffect(() => {
    if (!inviteCode) return;

    let isCancelled = false;
    fetch(`/api/lobby/${encodeURIComponent(inviteCode)}`)
      .then((response) => {
        if (response.ok && !isCancelled) router.replace(`/lobby/${inviteCode}`);
      })
      .catch(() => {});

    return () => {
      isCancelled = true;
    };
  }, [inviteCode, router]);

  const [state, joinLobby, isPending] = useActionState(
    async (_previous: FormState, formData: FormData): Promise<FormState> => {
      const code = inviteCode || String(formData.get("code"));
      const name = String(formData.get("name"));
      if (!code.trim() || !name.trim()) {
        return { code, name, error: "Please fill in all fields" };
      }

      try {
        const result = await joinLobbyAction(code, name);
        if (result.error) return { code, name, error: result.error };
        router.push(`/lobby/${result.code}`);
        return { code, name };
      } catch {
        return { code, name, error: "Failed to join lobby" };
      }
    },
    {},
  );

  return (
    <form action={joinLobby} className="mt-7 space-y-6">
      {!inviteCode && (
        <Input
          label="Room Code"
          name="code"
          placeholder={`Enter ${LOBBY_CODE_LENGTH}-character code`}
          defaultValue={state.code}
          maxLength={LOBBY_CODE_LENGTH}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          // Offset left padding to keep tracked text centered
          className="h-16 pl-[calc(1rem+0.4em)] text-center font-mono text-3xl font-bold uppercase tracking-[0.4em] text-brass-300 placeholder:font-sans placeholder:text-base placeholder:font-normal placeholder:normal-case placeholder:tracking-normal"
        />
      )}

      <Input
        label="Your Name"
        name="name"
        placeholder="Enter your display name"
        defaultValue={state.name}
        error={isPending ? undefined : state.error}
        autoComplete="nickname"
      />

      <Button
        type="submit"
        size="lg"
        fullWidth
        isPending={isPending}
        pendingLabel="Joining..."
      >
        Join Game
      </Button>
    </form>
  );
}
