/**
 * P2 pub/sub (ARCHITECTURE §8, ADR-108).
 * P1 uses polling and does not require an adapter.
 * Channels named by the spec: `problem:{id}:activity`,
 * `team:{id}:problem:{pid}`, `user:{id}:notifications`.
 */

export interface RealtimePort {
  publish(channel: string, body: Uint8Array): Promise<void>;
}
