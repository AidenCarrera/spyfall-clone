"use server";

import { headers } from "next/headers";
import { z } from "zod";
import {
  MAX_SPIES,
  MAX_TIMER_MINUTES,
  MIN_SPIES,
  MIN_TIMER_MINUTES,
} from "@/lib/game-rules";
import { LOBBY_CODE_PATTERN, normalizeLobbyCode } from "@/lib/lobby-code";
import { ALL_LOCATIONS } from "@/lib/locations";
import { checkRateLimit } from "@/lib/ratelimit";
import {
  createSessionToken,
  deleteSessionCookie,
  getSessionTokenHash,
  hashSessionToken,
  setSessionCookie,
} from "@/lib/session";
import { store, type LobbySettings, type UpdateResult } from "@/lib/store";

// Identifies the caller for rate limiting. Vercel's edge network overwrites
// both headers with the real client address, so they cannot be spoofed in
// production. `x-real-ip` is preferred because it is always a single address:
// `x-forwarded-for` is a client-to-proxy list, where only the first entry is
// the originating client. Falls back to a shared bucket for local development,
// where neither header is set.
async function getClientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-real-ip")?.trim() ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "127.0.0.1"
  );
}

const LobbyCodeSchema = z
  .string()
  .transform(normalizeLobbyCode)
  .pipe(z.string().regex(LOBBY_CODE_PATTERN, "Code must be 6 characters"));

const PlayerNameSchema = z
  .string()
  .trim()
  .min(1, "Name is required")
  .max(20, "Name must be 20 characters or less");

const JoinLobbySchema = z.object({
  code: LobbyCodeSchema,
  playerName: PlayerNameSchema,
});

const PlayerIdSchema = z.uuid();

const LOCATION_NAMES = new Set(ALL_LOCATIONS.map((l) => l.location));

const UpdateSettingsSchema = z.strictObject({
  timerDuration: z
    .int()
    .min(MIN_TIMER_MINUTES)
    .max(MAX_TIMER_MINUTES)
    .optional(),
  spyCount: z.int().min(MIN_SPIES).max(MAX_SPIES).optional(),
  selectedLocations: z
    .array(z.string())
    .min(1, "Select at least one location")
    .max(LOCATION_NAMES.size)
    .refine(
      (locations) => new Set(locations).size === locations.length,
      "Locations must be unique",
    )
    .refine(
      (locations) => locations.every((name) => LOCATION_NAMES.has(name)),
      "Invalid location selected",
    )
    .optional(),
});

const firstIssue = (error: z.ZodError) =>
  error.issues[0]?.message ?? "Invalid input";

/** Runs `update` on behalf of the player this browser has a session for. */
async function updateAsPlayer(
  code: string,
  errorMessage: string,
  update: (code: string, sessionTokenHash: string) => Promise<UpdateResult>,
) {
  const parsedCode = LobbyCodeSchema.safeParse(code);
  if (!parsedCode.success) return { error: "Invalid lobby code." };

  const sessionTokenHash = await getSessionTokenHash(parsedCode.data);
  if (!sessionTokenHash) {
    return { error: "Your lobby session is missing or expired." };
  }

  try {
    const result = await update(parsedCode.data, sessionTokenHash);
    if (result.success) return { success: true as const };
    return {
      error: result.reason === "not_found" ? "Lobby not found." : errorMessage,
    };
  } catch (error) {
    console.error(errorMessage, error);
    return { error: errorMessage };
  }
}

export async function createLobbyAction(hostName: string) {
  try {
    if (!(await checkRateLimit(await getClientIp(), "create"))) {
      return { error: "Too many requests. Please try again later." };
    }

    const parsedName = PlayerNameSchema.safeParse(hostName);
    if (!parsedName.success) return { error: firstIssue(parsedName.error) };

    const sessionToken = createSessionToken();
    const lobby = await store.createLobby(
      parsedName.data,
      hashSessionToken(sessionToken),
    );
    await setSessionCookie(lobby.code, sessionToken);
    return { code: lobby.code };
  } catch (error) {
    console.error("createLobbyAction error:", error);
    return { error: "Failed to create lobby. Please try again." };
  }
}

export async function joinLobbyAction(lobbyCode: string, name: string) {
  try {
    if (!(await checkRateLimit(await getClientIp(), "join"))) {
      return { error: "Too many requests. Please try again later." };
    }

    const parsed = JoinLobbySchema.safeParse({
      code: lobbyCode,
      playerName: name,
    });
    if (!parsed.success) return { error: firstIssue(parsed.error) };
    const { code, playerName } = parsed.data;

    // Someone who is already in the lobby goes back to their own seat.
    const existingTokenHash = await getSessionTokenHash(code);
    if (existingTokenHash) {
      const { player } = await store.getLobbyForSession(
        code,
        existingTokenHash,
      );
      if (player) return { code };
    }

    const sessionToken = createSessionToken();
    const result = await store.joinLobby(
      code,
      playerName,
      hashSessionToken(sessionToken),
    );
    if ("error" in result) return { error: result.error };

    await setSessionCookie(code, sessionToken);
    return { code };
  } catch (error) {
    console.error("joinLobbyAction error:", error);
    return {
      error: "Failed to join lobby. Please check the code and try again.",
    };
  }
}

export async function leaveLobbyAction(code: string) {
  return updateAsPlayer(
    code,
    "Failed to leave lobby.",
    async (lobbyCode, sessionTokenHash) => {
      const result = await store.leaveLobby(lobbyCode, sessionTokenHash);
      if (result.success) await deleteSessionCookie(lobbyCode);
      return result;
    },
  );
}

export async function startGameAction(code: string) {
  return updateAsPlayer(code, "Failed to start game.", store.startGame);
}

export async function togglePauseAction(code: string) {
  return updateAsPlayer(code, "Failed to pause or resume.", store.togglePause);
}

export async function resetGameAction(code: string) {
  return updateAsPlayer(code, "Failed to end game.", store.resetGame);
}

export async function kickPlayerAction(code: string, playerId: string) {
  const parsedId = PlayerIdSchema.safeParse(playerId);
  if (!parsedId.success) return { error: "Invalid player." };

  return updateAsPlayer(
    code,
    "Failed to kick player.",
    (lobbyCode, sessionTokenHash) =>
      store.kickPlayer(lobbyCode, sessionTokenHash, parsedId.data),
  );
}

export async function promoteHostAction(code: string, newHostId: string) {
  const parsedId = PlayerIdSchema.safeParse(newHostId);
  if (!parsedId.success) return { error: "Invalid player." };

  return updateAsPlayer(
    code,
    "Failed to change the host.",
    (lobbyCode, sessionTokenHash) =>
      store.promoteHost(lobbyCode, sessionTokenHash, parsedId.data),
  );
}

export async function updateSettingsAction(
  code: string,
  settings: Partial<LobbySettings>,
) {
  const parsed = UpdateSettingsSchema.safeParse(settings);
  if (!parsed.success) return { error: firstIssue(parsed.error) };

  return updateAsPlayer(
    code,
    "Failed to update settings.",
    (lobbyCode, sessionTokenHash) =>
      store.updateSettings(lobbyCode, sessionTokenHash, parsed.data),
  );
}
