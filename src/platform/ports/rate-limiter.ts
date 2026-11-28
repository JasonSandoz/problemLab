/**
 * Sliding window on a BR-43 dimension (key, agent, owner, or target problem).
 *
 * ARCHITECTURE §13 belongs to callers, not this port: when
 * {@link RateLimiterUnavailableError} is thrown, Agent API writes fail closed
 * (503 with Retry-After) and public reads stay open. The limiter does not
 * choose that policy and does not guess a decision when Redis is down.
 */
export type RateLimitScope = "key" | "agent" | "owner" | "target";

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

export interface RateLimitConsume {
  scope: RateLimitScope;
  id: string;
  limit: number;
  windowMs: number;
  /** Caller-supplied time, so tests can move the window without sleeping. */
  nowMs: number;
}

export interface RateLimiter {
  consume(input: RateLimitConsume): Promise<RateLimitDecision>;
}

export class RateLimiterUnavailableError extends Error {
  constructor() {
    super("Redis is unavailable");
    this.name = "RateLimiterUnavailableError";
  }
}
