import "server-only";
import type { Env } from "../../config/env-schema";
import type { Cache } from "../../ports/cache";
import { asUnavailable, cacheDown, connectRedis, openRedis } from "./redis";

/** Logical cache keys are stored as `cache:*` with the caller's TTL (ARCHITECTURE §9). */
export function cacheRedisKey(key: string): string {
  return `cache:${key}`;
}

export function createRedisCache(env: Pick<Env, "REDIS_URL">): Cache {
  if (env.REDIS_URL === undefined) {
    throw new Error("REDIS_URL is required for the Redis cache");
  }
  const client = openRedis(env.REDIS_URL);

  async function ready(): Promise<void> {
    await connectRedis(client, cacheDown);
  }

  return {
    async get(key) {
      await ready();
      try {
        const value = await client.get(cacheRedisKey(key));
        return value === null ? null : decode(value);
      } catch (error) {
        throw asUnavailable(error, cacheDown);
      }
    },

    async set(key, value, ttlMs) {
      if (!Number.isInteger(ttlMs) || ttlMs < 1) {
        throw new Error("cache TTL must be a positive number of milliseconds");
      }
      await ready();
      try {
        await client.set(cacheRedisKey(key), encode(value), { PX: ttlMs });
      } catch (error) {
        throw asUnavailable(error, cacheDown);
      }
    },

    async del(key) {
      await ready();
      try {
        await client.del(cacheRedisKey(key));
      } catch (error) {
        throw asUnavailable(error, cacheDown);
      }
    },
  };
}

function encode(value: Uint8Array): string {
  return Buffer.from(value).toString("base64");
}

function decode(value: string): Uint8Array {
  return new Uint8Array(Buffer.from(value, "base64"));
}
