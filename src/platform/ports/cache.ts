/**
 * Ephemeral cache (ARCHITECTURE §9). Every stored key is `cache:*` and has a TTL.
 * A Redis outage throws {@link CacheUnavailableError} rather than looking like a miss.
 */
export interface Cache {
  get(key: string): Promise<Uint8Array | null>;
  set(key: string, value: Uint8Array, ttlMs: number): Promise<void>;
  del(key: string): Promise<void>;
}

export class CacheUnavailableError extends Error {
  constructor() {
    super("Redis is unavailable");
    this.name = "CacheUnavailableError";
  }
}
