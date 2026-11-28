import { z } from "zod";

const nodeEnvs = ["development", "production"] as const;
const appEnvs = ["local", "preview", "staging", "production"] as const;
const scannerModes = ["vendor", "clamav", "fake"] as const;
const queueProviders = ["vercel", "local"] as const;
const logLevels = ["debug", "info", "warn", "error"] as const;
const rateLimitModes = ["enforce", "log"] as const;

const names = [
  "NODE_ENV",
  "APP_ENV",
  "APP_URL",
  "CONTENT_ORIGIN",
  "NEXT_PUBLIC_APP_URL",
  "DATABASE_URL",
  "DATABASE_URL_UNPOOLED",
  "DATABASE_URL_MIGRATOR",
  "DATABASE_URL_READ",
  "REDIS_URL",
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
  "AUTH_SECRET",
  "AUTH_GITHUB_ID",
  "AUTH_GITHUB_SECRET",
  "AUTH_GOOGLE_ID",
  "AUTH_GOOGLE_SECRET",
  "EMAIL_FROM",
  "RESEND_API_KEY",
  "SMTP_URL",
  "API_KEY_PEPPER",
  "ENCRYPTION_KEY",
  "S3_REGION",
  "S3_BUCKET_ARTIFACTS",
  "S3_BUCKET_EXPORTS",
  "S3_ACCESS_KEY_ID",
  "S3_SECRET_ACCESS_KEY",
  "S3_ENDPOINT",
  "CDN_SIGNING_KEY_ID",
  "CDN_SIGNING_PRIVATE_KEY",
  "SCANNER_WEBHOOK_SECRET",
  "SCANNER_MODE",
  "QUEUE_PROVIDER",
  "QUEUE_SIGNING_SECRET",
  "CRON_SECRET",
  "REALTIME_PROVIDER",
  "REALTIME_API_KEY",
  "SENTRY_DSN",
  "NEXT_PUBLIC_SENTRY_DSN",
  "SENTRY_AUTH_TOKEN",
  "OTEL_EXPORTER_OTLP_ENDPOINT",
  "OTEL_EXPORTER_OTLP_HEADERS",
  "LOG_LEVEL",
  "RATE_LIMIT_MODE",
  "SEED_ADMIN_EMAIL",
  "FEATURE_FLAG_OVERRIDES",
] as const;

type Name = (typeof names)[number];
type Raw = Record<Name, string | undefined>;
type Source = Record<string, string | undefined>;

export type Env = {
  NODE_ENV: (typeof nodeEnvs)[number];
  APP_ENV: (typeof appEnvs)[number];
  APP_URL: string;
  CONTENT_ORIGIN: string;
  NEXT_PUBLIC_APP_URL: string;
  DATABASE_URL: string;
  DATABASE_URL_UNPOOLED: string;
  DATABASE_URL_MIGRATOR: string | undefined;
  DATABASE_URL_READ: string | undefined;
  REDIS_URL: string | undefined;
  UPSTASH_REDIS_REST_URL: string | undefined;
  UPSTASH_REDIS_REST_TOKEN: string | undefined;
  AUTH_SECRET: string;
  AUTH_GITHUB_ID: string;
  AUTH_GITHUB_SECRET: string;
  AUTH_GOOGLE_ID: string;
  AUTH_GOOGLE_SECRET: string;
  EMAIL_FROM: string;
  RESEND_API_KEY: string | undefined;
  SMTP_URL: string | undefined;
  API_KEY_PEPPER: string;
  ENCRYPTION_KEY: string;
  S3_REGION: string;
  S3_BUCKET_ARTIFACTS: string;
  S3_BUCKET_EXPORTS: string;
  S3_ACCESS_KEY_ID: string;
  S3_SECRET_ACCESS_KEY: string;
  S3_ENDPOINT: string | undefined;
  CDN_SIGNING_KEY_ID: string | undefined;
  CDN_SIGNING_PRIVATE_KEY: string | undefined;
  SCANNER_WEBHOOK_SECRET: string;
  SCANNER_MODE: (typeof scannerModes)[number];
  QUEUE_PROVIDER: (typeof queueProviders)[number];
  QUEUE_SIGNING_SECRET: string | undefined;
  CRON_SECRET: string | undefined;
  REALTIME_PROVIDER: string | undefined;
  REALTIME_API_KEY: string | undefined;
  SENTRY_DSN: string | undefined;
  NEXT_PUBLIC_SENTRY_DSN: string | undefined;
  SENTRY_AUTH_TOKEN: string | undefined;
  OTEL_EXPORTER_OTLP_ENDPOINT: string | undefined;
  OTEL_EXPORTER_OTLP_HEADERS: string | undefined;
  LOG_LEVEL: (typeof logLevels)[number];
  RATE_LIMIT_MODE: (typeof rateLimitModes)[number];
  SEED_ADMIN_EMAIL: string | undefined;
  FEATURE_FLAG_OVERRIDES: string | undefined;
};

export class EnvValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EnvValidationError";
  }
}

const rawShape = Object.fromEntries(
  names.map((name) => [name, z.string().optional()]),
) as {
  [K in Name]: z.ZodOptional<z.ZodString>;
};

function pick(source: Source): Raw {
  const picked = {} as Raw;
  for (const name of names) {
    const value = source[name];
    picked[name] =
      value === undefined || value.length === 0 ? undefined : value;
  }
  return picked;
}

function hasProtocol(value: string, protocols: readonly string[]): boolean {
  try {
    return protocols.includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

function isEncryptionKey(value: string): boolean {
  const parts = value.split(",");
  if (parts.length === 0) {
    return false;
  }
  for (const part of parts) {
    const separator = part.indexOf(":");
    if (separator <= 0) {
      return false;
    }
    const kid = part.slice(0, separator);
    const encoded = part.slice(separator + 1);
    if (!/^[A-Za-z0-9_-]+$/.test(kid) || !/^[A-Za-z0-9+/]+=*$/.test(encoded)) {
      return false;
    }
    const decoded = Buffer.from(encoded, "base64");
    if (decoded.length !== 32) {
      return false;
    }
  }
  return true;
}

function isJson(value: string): boolean {
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
}

function schema(ci: boolean) {
  return z.object(rawShape).superRefine((value, ctx) => {
    const fail = (name: string, message: string) => {
      ctx.addIssue({
        code: "custom",
        path: [name],
        message: `${name} ${message}`,
      });
    };
    const present = (name: Name): string | undefined => {
      const current = value[name];
      if (current === undefined) {
        fail(name, "is required");
        return undefined;
      }
      return current;
    };
    const oneOf = <T extends string>(name: Name, allowed: readonly T[]) => {
      const current = present(name);
      if (current !== undefined && !allowed.includes(current as T)) {
        fail(name, `must be ${allowed.join(" or ")}`);
      }
    };
    const httpUrl = (name: Name, required: boolean) => {
      const current = value[name];
      if (current === undefined) {
        if (required) {
          fail(name, "is required");
        }
        return;
      }
      if (!hasProtocol(current, ["http:", "https:"])) {
        fail(name, "must be an http(s) URL");
      }
    };
    const postgresUrl = (name: Name, required: boolean) => {
      const current = value[name];
      if (current === undefined) {
        if (required) {
          fail(name, "is required");
        }
        return;
      }
      if (!hasProtocol(current, ["postgres:", "postgresql:"])) {
        fail(name, "must be a postgres URL");
      }
    };

    oneOf("NODE_ENV", nodeEnvs);
    oneOf("APP_ENV", appEnvs);
    httpUrl("APP_URL", true);
    httpUrl("CONTENT_ORIGIN", true);
    httpUrl("NEXT_PUBLIC_APP_URL", true);
    postgresUrl("DATABASE_URL", true);
    postgresUrl("DATABASE_URL_UNPOOLED", true);
    postgresUrl("DATABASE_URL_READ", false);

    if (
      value.REDIS_URL === undefined &&
      value.UPSTASH_REDIS_REST_URL === undefined
    ) {
      fail("REDIS_URL", "or UPSTASH_REDIS_REST_URL is required");
    }
    if (
      value.REDIS_URL !== undefined &&
      !hasProtocol(value.REDIS_URL, ["redis:", "rediss:"])
    ) {
      fail("REDIS_URL", "must be a redis URL");
    }
    httpUrl("UPSTASH_REDIS_REST_URL", false);

    const secret = present("AUTH_SECRET");
    if (secret !== undefined && new TextEncoder().encode(secret).length < 32) {
      fail("AUTH_SECRET", "must be at least 32 bytes");
    }
    present("AUTH_GITHUB_ID");
    present("AUTH_GITHUB_SECRET");
    present("AUTH_GOOGLE_ID");
    present("AUTH_GOOGLE_SECRET");

    const email = present("EMAIL_FROM");
    if (email !== undefined && !/^[^\s@]+@[^\s@]+$/.test(email)) {
      fail("EMAIL_FROM", "must be an email address");
    }

    const pepper = present("API_KEY_PEPPER");
    if (pepper !== undefined && !/^v[1-9]\d*:\S+$/.test(pepper)) {
      fail("API_KEY_PEPPER", "must be versioned as v1:…");
    }
    const encryptionKey = present("ENCRYPTION_KEY");
    if (encryptionKey !== undefined && !isEncryptionKey(encryptionKey)) {
      fail(
        "ENCRYPTION_KEY",
        "must be kid:base64 32-byte keys, comma-separated",
      );
    }

    present("S3_REGION");
    present("S3_BUCKET_ARTIFACTS");
    present("S3_BUCKET_EXPORTS");
    present("S3_ACCESS_KEY_ID");
    present("S3_SECRET_ACCESS_KEY");
    present("SCANNER_WEBHOOK_SECRET");
    oneOf("SCANNER_MODE", scannerModes);
    oneOf("QUEUE_PROVIDER", queueProviders);
    oneOf("LOG_LEVEL", logLevels);
    oneOf("RATE_LIMIT_MODE", rateLimitModes);

    const appEnv = value.APP_ENV;
    if (
      appEnv !== "local" &&
      appEnv !== "preview" &&
      appEnv !== "staging" &&
      appEnv !== "production"
    ) {
      return;
    }

    const previewOrAbove =
      appEnv === "preview" || appEnv === "staging" || appEnv === "production";
    const stagingOrProd = appEnv === "staging" || appEnv === "production";

    if (appEnv === "local") {
      const smtp = present("SMTP_URL");
      if (smtp !== undefined && !hasProtocol(smtp, ["smtp:", "smtps:"])) {
        fail("SMTP_URL", "must be an smtp URL");
      }
      httpUrl("S3_ENDPOINT", true);
    } else if (
      value.SMTP_URL !== undefined &&
      !hasProtocol(value.SMTP_URL, ["smtp:", "smtps:"])
    ) {
      fail("SMTP_URL", "must be an smtp URL");
    } else if (value.S3_ENDPOINT !== undefined) {
      httpUrl("S3_ENDPOINT", false);
    }

    if (appEnv === "local" || appEnv === "preview") {
      const admin = present("SEED_ADMIN_EMAIL");
      if (admin !== undefined && !/^[^\s@]+@[^\s@]+$/.test(admin)) {
        fail("SEED_ADMIN_EMAIL", "must be an email address");
      }
      const overrides = present("FEATURE_FLAG_OVERRIDES");
      if (overrides !== undefined && !isJson(overrides)) {
        fail("FEATURE_FLAG_OVERRIDES", "must be JSON");
      }
    } else if (
      value.FEATURE_FLAG_OVERRIDES !== undefined &&
      appEnv !== "production" &&
      !isJson(value.FEATURE_FLAG_OVERRIDES)
    ) {
      fail("FEATURE_FLAG_OVERRIDES", "must be JSON");
    }

    if (previewOrAbove) {
      present("UPSTASH_REDIS_REST_TOKEN");
      present("RESEND_API_KEY");
      present("QUEUE_SIGNING_SECRET");
      present("CRON_SECRET");
    }
    if (stagingOrProd) {
      postgresUrl("DATABASE_URL_MIGRATOR", true);
      present("CDN_SIGNING_KEY_ID");
      present("CDN_SIGNING_PRIVATE_KEY");
      httpUrl("SENTRY_DSN", true);
      httpUrl("NEXT_PUBLIC_SENTRY_DSN", true);
      httpUrl("OTEL_EXPORTER_OTLP_ENDPOINT", true);
      present("OTEL_EXPORTER_OTLP_HEADERS");
    } else {
      postgresUrl("DATABASE_URL_MIGRATOR", false);
      httpUrl("SENTRY_DSN", false);
      httpUrl("NEXT_PUBLIC_SENTRY_DSN", false);
      httpUrl("OTEL_EXPORTER_OTLP_ENDPOINT", false);
    }
    if (ci) {
      present("SENTRY_AUTH_TOKEN");
    }
  });
}

function checkedEnum<T extends string>(
  value: string | undefined,
  allowed: readonly T[],
): T {
  if (value !== undefined && allowed.includes(value as T)) {
    return value as T;
  }
  throw new EnvValidationError("invalid enum");
}

export function parseEnv(source: Source): Env {
  const result = schema(source.CI === "true").safeParse(pick(source));
  if (!result.success) {
    const message = result.error.issues
      .map((issue) => issue.message)
      .join("\n");
    throw new EnvValidationError(message);
  }
  const value = result.data;
  return {
    NODE_ENV: checkedEnum(value.NODE_ENV, nodeEnvs),
    APP_ENV: checkedEnum(value.APP_ENV, appEnvs),
    APP_URL: value.APP_URL ?? "",
    CONTENT_ORIGIN: value.CONTENT_ORIGIN ?? "",
    NEXT_PUBLIC_APP_URL: value.NEXT_PUBLIC_APP_URL ?? "",
    DATABASE_URL: value.DATABASE_URL ?? "",
    DATABASE_URL_UNPOOLED: value.DATABASE_URL_UNPOOLED ?? "",
    DATABASE_URL_MIGRATOR: value.DATABASE_URL_MIGRATOR,
    DATABASE_URL_READ: value.DATABASE_URL_READ,
    REDIS_URL: value.REDIS_URL,
    UPSTASH_REDIS_REST_URL: value.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: value.UPSTASH_REDIS_REST_TOKEN,
    AUTH_SECRET: value.AUTH_SECRET ?? "",
    AUTH_GITHUB_ID: value.AUTH_GITHUB_ID ?? "",
    AUTH_GITHUB_SECRET: value.AUTH_GITHUB_SECRET ?? "",
    AUTH_GOOGLE_ID: value.AUTH_GOOGLE_ID ?? "",
    AUTH_GOOGLE_SECRET: value.AUTH_GOOGLE_SECRET ?? "",
    EMAIL_FROM: value.EMAIL_FROM ?? "",
    RESEND_API_KEY: value.RESEND_API_KEY,
    SMTP_URL: value.SMTP_URL,
    API_KEY_PEPPER: value.API_KEY_PEPPER ?? "",
    ENCRYPTION_KEY: value.ENCRYPTION_KEY ?? "",
    S3_REGION: value.S3_REGION ?? "",
    S3_BUCKET_ARTIFACTS: value.S3_BUCKET_ARTIFACTS ?? "",
    S3_BUCKET_EXPORTS: value.S3_BUCKET_EXPORTS ?? "",
    S3_ACCESS_KEY_ID: value.S3_ACCESS_KEY_ID ?? "",
    S3_SECRET_ACCESS_KEY: value.S3_SECRET_ACCESS_KEY ?? "",
    S3_ENDPOINT: value.S3_ENDPOINT,
    CDN_SIGNING_KEY_ID: value.CDN_SIGNING_KEY_ID,
    CDN_SIGNING_PRIVATE_KEY: value.CDN_SIGNING_PRIVATE_KEY,
    SCANNER_WEBHOOK_SECRET: value.SCANNER_WEBHOOK_SECRET ?? "",
    SCANNER_MODE: checkedEnum(value.SCANNER_MODE, scannerModes),
    QUEUE_PROVIDER: checkedEnum(value.QUEUE_PROVIDER, queueProviders),
    QUEUE_SIGNING_SECRET: value.QUEUE_SIGNING_SECRET,
    CRON_SECRET: value.CRON_SECRET,
    REALTIME_PROVIDER: value.REALTIME_PROVIDER,
    REALTIME_API_KEY: value.REALTIME_API_KEY,
    SENTRY_DSN: value.SENTRY_DSN,
    NEXT_PUBLIC_SENTRY_DSN: value.NEXT_PUBLIC_SENTRY_DSN,
    SENTRY_AUTH_TOKEN: value.SENTRY_AUTH_TOKEN,
    OTEL_EXPORTER_OTLP_ENDPOINT: value.OTEL_EXPORTER_OTLP_ENDPOINT,
    OTEL_EXPORTER_OTLP_HEADERS: value.OTEL_EXPORTER_OTLP_HEADERS,
    LOG_LEVEL: checkedEnum(value.LOG_LEVEL, logLevels),
    RATE_LIMIT_MODE: checkedEnum(value.RATE_LIMIT_MODE, rateLimitModes),
    SEED_ADMIN_EMAIL: value.SEED_ADMIN_EMAIL,
    FEATURE_FLAG_OVERRIDES:
      value.APP_ENV === "production" ? undefined : value.FEATURE_FLAG_OVERRIDES,
  };
}

let cached: Env | undefined;

export { names as envNames };

export function getEnv(): Env {
  cached ??= parseEnv(process.env);
  return cached;
}
