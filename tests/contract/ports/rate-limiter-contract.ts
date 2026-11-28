import { expect, test } from "vitest";
import type {
  RateLimitScope,
  RateLimiter,
} from "../../../src/platform/ports/rate-limiter";

/**
 * Rate-limiter contract. IMP-006.d runs the same function against Upstash REST.
 * Callers apply ARCHITECTURE §13; this suite only checks the window.
 */
export function registerRateLimiterContract(
  load: () => RateLimiter,
  ttlMs: (scope: RateLimitScope, id: string) => Promise<number>,
): void {
  test("sliding window allows the limit, then reports retryAfterMs, and sets a TTL", async () => {
    const limiter = load();
    const id = crypto.randomUUID();
    const windowMs = 10_000;
    const input = {
      scope: "agent" as const,
      id,
      limit: 2,
      windowMs,
    };
    const first = await limiter.consume({ ...input, nowMs: 1_000 });
    expect(first).toEqual({ allowed: true, remaining: 1, retryAfterMs: 0 });
    const second = await limiter.consume({ ...input, nowMs: 1_000 });
    expect(second).toEqual({ allowed: true, remaining: 0, retryAfterMs: 0 });
    const blocked = await limiter.consume({ ...input, nowMs: 1_500 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterMs).toBe(9_500);
    const ttl = await ttlMs("agent", id);
    expect(ttl).toBeGreaterThan(0);
    expect(ttl).toBeLessThanOrEqual(windowMs);
    const later = await limiter.consume({ ...input, nowMs: 11_000 });
    expect(later.allowed).toBe(true);
    expect(later.remaining).toBe(1);
  });

  test("key, agent, owner, and target windows are separate", async () => {
    const limiter = load();
    const id = crypto.randomUUID();
    const scopes = ["key", "agent", "owner", "target"] as const;
    for (const scope of scopes) {
      const decision = await limiter.consume({
        scope,
        id,
        limit: 1,
        windowMs: 5_000,
        nowMs: 0,
      });
      expect(decision.allowed).toBe(true);
      const ttl = await ttlMs(scope, id);
      expect(ttl).toBeGreaterThan(0);
      expect(ttl).toBeLessThanOrEqual(5_000);
    }
  });
}
