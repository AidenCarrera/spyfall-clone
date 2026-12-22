import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

// Joining a lobby gives the browser a random token in a cookie for that lobby.
// Redis stores only the token's hash, next to the player it belongs to.

const SESSION_MAX_AGE_SECONDS = 86400;

export function createSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function getSessionCookieName(code: string): string {
  return `spyfall_session_${code}`;
}

export async function setSessionCookie(code: string, sessionToken: string) {
  const cookieStore = await cookies();
  cookieStore.set({
    name: getSessionCookieName(code),
    value: sessionToken,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function deleteSessionCookie(code: string) {
  const cookieStore = await cookies();
  cookieStore.delete(getSessionCookieName(code));
}

export async function getSessionTokenHash(
  code: string,
): Promise<string | undefined> {
  const cookieStore = await cookies();
  const token = cookieStore.get(getSessionCookieName(code))?.value;
  return token ? hashSessionToken(token) : undefined;
}
