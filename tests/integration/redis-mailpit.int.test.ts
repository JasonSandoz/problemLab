import { beforeAll } from "vitest";
import { createRedisCache } from "../../src/platform/adapters/upstash/cache";
import { cacheRedisKey } from "../../src/platform/adapters/upstash/cache";
import { createMailpitEmail } from "../../src/platform/adapters/mailpit/email";
import {
  createRedisRateLimiter,
  rateLimitRedisKey,
} from "../../src/platform/adapters/upstash/rate-limiter";
import { openRedis } from "../../src/platform/adapters/upstash/redis";
import type { Cache } from "../../src/platform/ports/cache";
import type { EmailPort } from "../../src/platform/ports/email";
import type { RateLimiter } from "../../src/platform/ports/rate-limiter";
import { registerCacheContract } from "../contract/ports/cache-contract";
import { registerEmailContract } from "../contract/ports/email-contract";
import { registerRateLimiterContract } from "../contract/ports/rate-limiter-contract";

const redisUrl = required("REDIS_URL");
const smtpUrl = required("SMTP_URL");
const mailpit = new URL(required("MAILPIT_INFO_URL"));

let cache: Cache;
let limiter: RateLimiter;
let email: EmailPort;
const redis = openRedis(redisUrl);

beforeAll(async () => {
  await redis.connect();
  cache = createRedisCache({ REDIS_URL: redisUrl });
  limiter = createRedisRateLimiter({ REDIS_URL: redisUrl });
  email = createMailpitEmail({ SMTP_URL: smtpUrl });
});

registerCacheContract(
  () => cache,
  async (key) => redis.pTTL(cacheRedisKey(key)),
);
registerRateLimiterContract(
  () => limiter,
  async (scope, id) => redis.pTTL(rateLimitRedisKey(scope, id)),
);
registerEmailContract(
  () => email,
  (to) => readMailpit(mailpit.origin, to),
);

async function readMailpit(
  origin: string,
  to: string,
): Promise<{ subject: string; text: string } | null> {
  const list = await fetch(`${origin}/api/v1/messages`);
  if (!list.ok) {
    throw new Error(`Mailpit list failed: ${list.status}`);
  }
  const body = (await list.json()) as {
    messages: {
      ID: string;
      To: { Address: string }[];
    }[];
  };
  const match = body.messages.find((message) =>
    message.To.some((item) => item.Address === to),
  );
  if (match === undefined) {
    return null;
  }
  const detail = await fetch(`${origin}/api/v1/message/${match.ID}`);
  if (!detail.ok) {
    throw new Error(`Mailpit message failed: ${detail.status}`);
  }
  const message = (await detail.json()) as { Subject: string; Text: string };
  return { subject: message.Subject, text: message.Text.trimEnd() };
}

function required(name: string): string {
  const value = process.env[name];
  if (value === undefined || value.length === 0) {
    throw new Error(`${name} is required`);
  }
  return value;
}
