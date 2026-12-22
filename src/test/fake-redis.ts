const entries = new Map<string, string>();

/**
 * In-memory stand-in for the Upstash client. Values round-trip through JSON
 * like the real one, and every call is async so concurrent updates interleave.
 */
export const fakeRedis = {
  async get(key: string): Promise<unknown> {
    const value = entries.get(key);
    return value === undefined ? null : JSON.parse(value);
  },

  async set(key: string, value: unknown, options?: { nx?: boolean }) {
    if (options?.nx && entries.has(key)) return null;
    entries.set(key, JSON.stringify(value));
    return "OK";
  },

  // Mirrors COMPARE_AND_SET_LOBBY_SCRIPT in store.ts. Keep the two in sync: the
  // Lua itself is not executed by these tests.
  async eval(
    _script: string,
    [key]: [string],
    [expectedVersion, lobby]: [string, string],
  ) {
    const current = entries.get(key);
    if (current === undefined) return -1;
    if (JSON.parse(current).version !== Number(expectedVersion)) return 0;

    if (lobby === "") entries.delete(key);
    else entries.set(key, lobby);
    return 1;
  },

  clear: () => entries.clear(),
};
