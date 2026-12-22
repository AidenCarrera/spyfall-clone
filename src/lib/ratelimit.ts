import { Ratelimit } from "@upstash/ratelimit";
import { redis } from "./redis";

// Separate limits keep lobby creation from using up join attempts.
const limiters = {
  create: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, "60 s"),
    analytics: true,
    prefix: "rl:create",
  }),
  join: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, "60 s"),
    analytics: true,
    prefix: "rl:join",
  }),
};

export async function checkRateLimit(
  identifier: string,
  type: keyof typeof limiters,
) {
  const { success } = await limiters[type].limit(identifier);
  return success;
}
