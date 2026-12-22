// Free of server imports so client components can use it.

export const LOBBY_CODE_LENGTH = 6;

export const LOBBY_CODE_PATTERN = new RegExp(
  `^[A-Z0-9]{${LOBBY_CODE_LENGTH}}$`,
);

const LOBBY_CODE_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Cleans up a typed or linked code. Everything past that point expects this form. */
export function normalizeLobbyCode(code: string): string {
  return code.trim().toUpperCase();
}

export function generateLobbyCode(): string {
  let code = "";
  for (let i = 0; i < LOBBY_CODE_LENGTH; i++) {
    code += LOBBY_CODE_ALPHABET.charAt(
      Math.floor(Math.random() * LOBBY_CODE_ALPHABET.length),
    );
  }
  return code;
}

// Realtime channel and event used to tell a lobby's players to refetch.
export const LOBBY_CHANGED_EVENT = "changed";

export function lobbyChannelName(code: string): string {
  return `lobby-${code}`;
}
