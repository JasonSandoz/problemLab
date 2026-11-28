import { expect, test } from "vitest";
import type { Cache } from "../../../src/platform/ports/cache";

/** Cache contract. IMP-006.d runs the same function against Upstash REST. */
export function registerCacheContract(
  load: () => Cache,
  ttlMs: (key: string) => Promise<number>,
): void {
  test("cache get, set, and del round-trip a value with a TTL", async () => {
    const cache = load();
    const key = `problem:${crypto.randomUUID()}`;
    expect(await cache.get(key)).toBeNull();
    const value = new TextEncoder().encode("overview");
    await cache.set(key, value, 30_000);
    expect(await cache.get(key)).toEqual(value);
    const ttl = await ttlMs(key);
    expect(ttl).toBeGreaterThan(0);
    expect(ttl).toBeLessThanOrEqual(30_000);
    await cache.del(key);
    expect(await cache.get(key)).toBeNull();
  });
}
