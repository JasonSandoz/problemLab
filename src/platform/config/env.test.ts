import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { EnvValidationError, parseEnv } from "./env";

const encryptionKey = `local:${Buffer.alloc(32).toString("base64")}`;

function validLocal(
  overrides: Record<string, string | undefined> = {},
): Record<string, string | undefined> {
  const base: Record<string, string | undefined> = {
    NODE_ENV: "development",
    APP_ENV: "local",
    APP_URL: "http://localhost:3000",
    CONTENT_ORIGIN: "http://localhost:9000",
    NEXT_PUBLIC_APP_URL: "http://localhost:3000",
    DATABASE_URL: "postgres://problemlab:problemlab@localhost:5432/problemlab",
    DATABASE_URL_UNPOOLED:
      "postgres://problemlab:problemlab@localhost:5432/problemlab",
    REDIS_URL: "redis://localhost:6379",
    AUTH_SECRET: "local-dev-auth-secret-must-be-32b",
    AUTH_GITHUB_ID: "local-github-id",
    AUTH_GITHUB_SECRET: "local-github-secret",
    AUTH_GOOGLE_ID: "local-google-id",
    AUTH_GOOGLE_SECRET: "local-google-secret",
    EMAIL_FROM: "noreply@example.com",
    SMTP_URL: "smtp://localhost:1025",
    API_KEY_PEPPER: "v1:local-dev-pepper",
    ENCRYPTION_KEY: encryptionKey,
    S3_REGION: "us-east-1",
    S3_BUCKET_ARTIFACTS: "problemlab-artifacts",
    S3_BUCKET_EXPORTS: "problemlab-exports",
    S3_ACCESS_KEY_ID: "problemlab",
    S3_SECRET_ACCESS_KEY: "problemlab-secret",
    S3_ENDPOINT: "http://localhost:9000",
    SCANNER_WEBHOOK_SECRET: "local-scanner-webhook",
    SCANNER_MODE: "fake",
    QUEUE_PROVIDER: "local",
    LOG_LEVEL: "debug",
    RATE_LIMIT_MODE: "enforce",
    SEED_ADMIN_EMAIL: "admin@example.com",
    FEATURE_FLAG_OVERRIDES: "{}",
  };
  const merged: Record<string, string | undefined> = { ...base, ...overrides };
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined) {
      delete merged[key];
    }
  }
  return merged;
}

function previewEnv(overrides: Record<string, string | undefined> = {}) {
  return validLocal({
    APP_ENV: "preview",
    SMTP_URL: undefined,
    S3_ENDPOINT: undefined,
    UPSTASH_REDIS_REST_TOKEN: "local-upstash-token",
    RESEND_API_KEY: "local-resend-key",
    QUEUE_SIGNING_SECRET: "local-queue-signing",
    CRON_SECRET: "local-cron-secret",
    ...overrides,
  });
}

test("accepts a complete local environment", () => {
  const env = parseEnv(validLocal());
  expect(env.APP_ENV).toBe("local");
  expect(env.SMTP_URL).toBe("smtp://localhost:1025");
  expect(env.FEATURE_FLAG_OVERRIDES).toBe("{}");
});

test("fails fast when a required variable is missing", () => {
  const secret = validLocal().AUTH_SECRET;
  expect(() => parseEnv(validLocal({ DATABASE_URL: undefined }))).toThrow(
    EnvValidationError,
  );
  try {
    parseEnv(validLocal({ DATABASE_URL: undefined }));
  } catch (error) {
    expect(error).toBeInstanceOf(EnvValidationError);
    const message = error instanceof Error ? error.message : "";
    expect(message).toContain("DATABASE_URL is required");
    expect(message).not.toContain(secret);
  }
});

test("fails fast when a secret is invalid and does not echo the value", () => {
  const invalid = "too-short";
  try {
    parseEnv(validLocal({ AUTH_SECRET: invalid }));
    expect.unreachable();
  } catch (error) {
    expect(error).toBeInstanceOf(EnvValidationError);
    const message = error instanceof Error ? error.message : "";
    expect(message).toContain("AUTH_SECRET must be at least 32 bytes");
    expect(message).not.toContain(invalid);
  }
});

test("requires Mailpit and MinIO settings only for local", () => {
  expect(() => parseEnv(validLocal({ SMTP_URL: undefined }))).toThrow(
    /SMTP_URL is required/,
  );
  const preview = parseEnv(previewEnv());
  expect(preview.APP_ENV).toBe("preview");
  expect(preview.SMTP_URL).toBeUndefined();
  expect(() => parseEnv(previewEnv({ RESEND_API_KEY: undefined }))).toThrow(
    /RESEND_API_KEY is required/,
  );
});

test("ignores feature flag overrides in production", () => {
  const env = parseEnv(
    previewEnv({
      APP_ENV: "production",
      FEATURE_FLAG_OVERRIDES: JSON.stringify({ private_problems: true }),
      DATABASE_URL_MIGRATOR:
        "postgres://migrator:migrator@localhost:5432/problemlab",
      CDN_SIGNING_KEY_ID: "local-cdn-key",
      CDN_SIGNING_PRIVATE_KEY: "local-cdn-private",
      SENTRY_DSN: "https://example.ingest.sentry.io/1",
      NEXT_PUBLIC_SENTRY_DSN: "https://example.ingest.sentry.io/1",
      OTEL_EXPORTER_OTLP_ENDPOINT: "https://otel.example.com",
      OTEL_EXPORTER_OTLP_HEADERS: "authorization=local",
      SEED_ADMIN_EMAIL: undefined,
    }),
  );
  expect(env.FEATURE_FLAG_OVERRIDES).toBeUndefined();
});

test(".env.example is a valid local environment", () => {
  const parsed: Record<string, string> = {};
  const text = readFileSync(
    new URL("../../../.env.example", import.meta.url),
    "utf8",
  );
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.length === 0 || trimmed.startsWith("#")) {
      continue;
    }
    const eq = trimmed.indexOf("=");
    const key = trimmed.slice(0, eq);
    let value = trimmed.slice(eq + 1);
    const comment = value.indexOf(" #");
    if (comment !== -1) {
      value = value.slice(0, comment);
    }
    parsed[key] = value;
  }
  const env = parseEnv({ ...parsed, CI: "true" });
  expect(env.APP_ENV).toBe("local");
  expect(env.SENTRY_AUTH_TOKEN).toBe("local-sentry-token");
});

test("T-67 accepts valid ENCRYPTION_KEY and API_KEY_PEPPER values", () => {
  const active = `active:${Buffer.alloc(32, 1).toString("base64")}`;
  const older = `older:${Buffer.alloc(32, 2).toString("base64")}`;
  const env = parseEnv(
    validLocal({
      ENCRYPTION_KEY: `${active},${older}`,
      API_KEY_PEPPER: "v1:pepper-material",
    }),
  );
  expect(env.ENCRYPTION_KEY).toBe(`${active},${older}`);
  expect(env.API_KEY_PEPPER).toBe("v1:pepper-material");
  expect(
    parseEnv(validLocal({ API_KEY_PEPPER: "v12:another-pepper" }))
      .API_KEY_PEPPER,
  ).toBe("v12:another-pepper");
});

test("T-67 rejects malformed ENCRYPTION_KEY and API_KEY_PEPPER values", () => {
  const shortKey = `k1:${Buffer.alloc(16, 1).toString("base64")}`;
  expect(() => parseEnv(validLocal({ ENCRYPTION_KEY: shortKey }))).toThrow(
    /ENCRYPTION_KEY must be kid:base64 32-byte keys/,
  );
  expect(() => parseEnv(validLocal({ ENCRYPTION_KEY: "not-a-key" }))).toThrow(
    /ENCRYPTION_KEY must be kid:base64 32-byte keys/,
  );
  expect(() =>
    parseEnv(validLocal({ API_KEY_PEPPER: "pepper-without-version" })),
  ).toThrow(/API_KEY_PEPPER must be versioned as v1/);
  expect(() => parseEnv(validLocal({ API_KEY_PEPPER: "v1:" }))).toThrow(
    /API_KEY_PEPPER must be versioned as v1/,
  );
});

test("requires the Sentry auth token when CI is set", () => {
  expect(() => parseEnv(validLocal({ CI: "true" }))).toThrow(
    /SENTRY_AUTH_TOKEN is required/,
  );
  const env = parseEnv(
    validLocal({ CI: "true", SENTRY_AUTH_TOKEN: "local-sentry-token" }),
  );
  expect(env.SENTRY_AUTH_TOKEN).toBe("local-sentry-token");
});
