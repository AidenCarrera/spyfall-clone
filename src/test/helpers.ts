import { cookies } from "next/headers";
import { getSessionCookieName, hashSessionToken } from "@/lib/session";
import { store, type Lobby } from "@/lib/store";
import { fakeRedis } from "./fake-redis";

export const PLAYER_NAMES = [
  "Ann",
  "Bob",
  "Cy",
  "Dee",
  "Eli",
  "Fay",
  "Gus",
  "Hal",
  "Ivy",
  "Jo",
  "Kit",
  "Lee",
];

/** Each player's session token is simply their name. */
export const session = (name: string) => hashSessionToken(name);

/** Creates a lobby where the first of `playerCount` players (Ann) is host. */
export async function createLobby(playerCount: number): Promise<string> {
  const [host, ...guests] = PLAYER_NAMES.slice(0, playerCount);
  const { code } = await store.createLobby(host!, session(host!));
  for (const name of guests) await store.joinLobby(code, name, session(name));
  return code;
}

export async function createGame(playerCount: number, spyCount = 1) {
  const code = await createLobby(playerCount);
  await store.updateSettings(code, session("Ann"), { spyCount });
  await store.startGame(code, session("Ann"));
  return code;
}

/** Reads stored state directly, including secrets no client should see. */
export async function readLobby(code: string): Promise<Lobby> {
  return (await fakeRedis.get(`lobby:${code}`)) as Lobby;
}

export async function signInAs(name: string, code: string) {
  (await cookies()).set({ name: getSessionCookieName(code), value: name });
}
