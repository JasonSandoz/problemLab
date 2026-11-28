import { Client } from "pg";
import { createClient } from "redis";
import { expect, test } from "vitest";

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (value === undefined || value.length === 0) {
    throw new Error(`missing ${name}`);
  }
  return value;
}

async function retry<T>(label: string, action: () => Promise<T>): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= 20; attempt += 1) {
    try {
      return await action();
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  const message =
    lastError instanceof Error ? lastError.message : String(lastError);
  throw new Error(`${label} did not become reachable: ${message}`);
}

test("connects to Postgres and runs select 1", async () => {
  const value = await retry("postgres", async () => {
    const client = new Client({
      host: requiredEnv("PGHOST"),
      port: Number(requiredEnv("PGPORT")),
      user: requiredEnv("PGUSER"),
      password: requiredEnv("PGPASSWORD"),
      database: requiredEnv("PGDATABASE"),
    });
    await client.connect();
    try {
      const result = await client.query<{ ok: number }>("select 1 as ok");
      return result.rows[0]?.ok;
    } finally {
      await client.end();
    }
  });
  expect(value).toBe(1);
}, 30_000);

test("connects to Redis and receives PONG", async () => {
  const pong = await retry("redis", async () => {
    const client = createClient({ url: requiredEnv("REDIS_URL") });
    client.on("error", () => undefined);
    await client.connect();
    try {
      return await client.ping();
    } finally {
      await client.quit();
    }
  });
  expect(pong).toBe("PONG");
}, 30_000);

test("connects to MinIO health endpoint", async () => {
  const status = await retry("minio", async () => {
    const response = await fetch(requiredEnv("MINIO_HEALTH_URL"));
    if (!response.ok) {
      throw new Error(`status ${response.status}`);
    }
    return response.status;
  });
  expect(status).toBe(200);
}, 30_000);

test("connects to Mailpit info API", async () => {
  const version = await retry("mailpit", async () => {
    const response = await fetch(requiredEnv("MAILPIT_INFO_URL"));
    if (!response.ok) {
      throw new Error(`status ${response.status}`);
    }
    const body: unknown = await response.json();
    if (typeof body !== "object" || body === null || !("Version" in body)) {
      throw new Error("info response has no Version");
    }
    const reported = body.Version;
    if (typeof reported !== "string" || reported.length === 0) {
      throw new Error("info Version is empty");
    }
    return reported;
  });
  expect(version.length).toBeGreaterThan(0);
}, 30_000);
