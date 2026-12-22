import { beforeEach, vi } from "vitest";
import { fakeRedis } from "./fake-redis";

const { cookieJar } = vi.hoisted(() => ({
  cookieJar: new Map<string, string>(),
}));

// Applied to every test file, so no test can reach a real database.
vi.mock("@/lib/redis", async () => ({
  redis: (await import("./fake-redis")).fakeRedis,
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value === undefined ? undefined : { name, value };
    },
    set: ({ name, value }: { name: string; value: string }) =>
      cookieJar.set(name, value),
    delete: (name: string) => cookieJar.delete(name),
  }),
}));

beforeEach(() => {
  fakeRedis.clear();
  cookieJar.clear();
});
