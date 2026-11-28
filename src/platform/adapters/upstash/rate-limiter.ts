import { randomUUID } from "node:crypto";
import "server-only";
import type { Env } from "../../config/env-schema";
import type {
  RateLimitDecision,
  RateLimitScope,
  RateLimiter,
} from "../../ports/rate-limiter";
import { asUnavailable, connectRedis, limiterDown, openRedis } from "./redis";

const SLIDING_WINDOW = `
local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local member = ARGV[4]
redis.call('ZREMRANGEBYSCORE', key, '-inf', now - window)
local count = redis.call('ZCARD', key)
if count >= limit then
  local oldest = redis.call('ZRANGE', key, 0, 0, 'WITHSCORES')
  local retry = 0
  if oldest[2] ~= nil then
    retry = oldest[2] + window - now
    if retry < 0 then
      retry = 0
    end
  end
  redis.call('PEXPIRE', key, window)
  return {0, 0, retry}
end
redis.call('ZADD', key, now, member)
redis.call('PEXPIRE', key, window)
return {1, limit - count - 1, 0}
`;

/** Rate-limit keys are `rl:<scope>:<id>` and always receive a TTL (ARCHITECTURE §9). */
export function rateLimitRedisKey(scope: RateLimitScope, id: string): string {
  return `rl:${scope}:${id}`;
}

export function createRedisRateLimiter(
  env: Pick<Env, "REDIS_URL">,
): RateLimiter {
  if (env.REDIS_URL === undefined) {
    throw new Error("REDIS_URL is required for the Redis rate limiter");
  }
  const client = openRedis(env.REDIS_URL);

  return {
    async consume({ scope, id, limit, windowMs, nowMs }) {
      if (!Number.isInteger(limit) || limit < 1) {
        throw new Error("rate limit must be a positive integer");
      }
      if (!Number.isInteger(windowMs) || windowMs < 1) {
        throw new Error(
          "rate limit window must be a positive number of milliseconds",
        );
      }
      await connectRedis(client, limiterDown);
      try {
        const raw = await client.eval(SLIDING_WINDOW, {
          keys: [rateLimitRedisKey(scope, id)],
          arguments: [
            String(nowMs),
            String(windowMs),
            String(limit),
            randomUUID(),
          ],
        });
        return decision(raw);
      } catch (error) {
        throw asUnavailable(error, limiterDown);
      }
    },
  };
}

function decision(raw: unknown): RateLimitDecision {
  if (!Array.isArray(raw) || raw.length !== 3) {
    throw new Error("rate limit script returned an unexpected result");
  }
  const allowed = Number(raw[0]);
  const remaining = Number(raw[1]);
  const retryAfterMs = Number(raw[2]);
  if (
    !Number.isFinite(allowed) ||
    !Number.isFinite(remaining) ||
    !Number.isFinite(retryAfterMs)
  ) {
    throw new Error("rate limit script returned an unexpected result");
  }
  return {
    allowed: allowed === 1,
    remaining,
    retryAfterMs,
  };
}
