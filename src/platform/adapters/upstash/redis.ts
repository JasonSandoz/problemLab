import { createClient } from "redis";
import { CacheUnavailableError } from "../../ports/cache";
import { RateLimiterUnavailableError } from "../../ports/rate-limiter";

export function openRedis(url: string) {
  return createClient({
    url,
    RESP: 2,
    disableOfflineQueue: true,
    socket: {
      connectTimeout: 500,
      reconnectStrategy: () => false,
    },
  });
}

type RedisConnection = ReturnType<typeof openRedis>;

export async function connectRedis(
  client: RedisConnection,
  unavailable: () => Error,
): Promise<void> {
  if (client.isOpen) {
    return;
  }
  try {
    await client.connect();
  } catch (error) {
    throw asUnavailable(error, unavailable);
  }
}

export function asUnavailable(error: unknown, unavailable: () => Error): Error {
  if (!isConnectivity(error)) {
    throw error;
  }
  return unavailable();
}

function isConnectivity(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  const code = "code" in error ? String(error.code) : "";
  return (
    code === "ECONNREFUSED" ||
    code === "ENOTFOUND" ||
    code === "ETIMEDOUT" ||
    code === "ECONNRESET" ||
    error.name === "ConnectionTimeoutError" ||
    error.name === "SocketClosedUnexpectedlyError" ||
    error.message.includes("ECONNREFUSED") ||
    error.message.includes("Socket closed")
  );
}

export function cacheDown(): Error {
  return new CacheUnavailableError();
}

export function limiterDown(): Error {
  return new RateLimiterUnavailableError();
}
