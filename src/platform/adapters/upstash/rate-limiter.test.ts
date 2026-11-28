import { expect, test } from "vitest";
import { RateLimiterUnavailableError } from "../../ports/rate-limiter";
import { createRedisRateLimiter } from "./rate-limiter";

test("rate limiter raises a typed error when Redis is down", async () => {
  const limiter = createRedisRateLimiter({
    REDIS_URL: "redis://127.0.0.1:6399",
  });
  await expect(
    limiter.consume({
      scope: "key",
      id: "missing",
      limit: 1,
      windowMs: 1000,
      nowMs: 0,
    }),
  ).rejects.toBeInstanceOf(RateLimiterUnavailableError);
});
