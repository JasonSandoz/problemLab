import { expect, test } from "vitest";
import { manualClock, systemClock } from "../../../src/platform/adapters/clock";
import { idsFor } from "../../../src/platform/adapters/ids";
import { createCronSimulator } from "../../../src/platform/adapters/local-queue/cron";
import { createLocalQueue } from "../../../src/platform/adapters/local-queue/queue";
import {
  CryptoError,
  decryptSecret,
  encryptSecret,
  hashApiKey,
  readNonce,
  verifyApiKey,
} from "../../../src/platform/security/crypto";

const minute = 60_000;

test("system clock stays near the wall clock", () => {
  expect(Math.abs(systemClock().now().getTime() - Date.now())).toBeLessThan(
    1_000,
  );
});

test("manual clock advances and Ids follow it", () => {
  const clock = manualClock(new Date("2024-01-01T00:00:00.000Z"));
  const ids = idsFor(clock);
  const first = ids.uuidV7();
  clock.advance(1);
  const second = ids.uuidV7();
  expect(first < second).toBe(true);
  const publicId = ids.typeId("prb");
  expect(publicId.startsWith("prb_")).toBe(true);
  expect(ids.parseTypeId(publicId, "prb")).toMatch(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
  );
});

test("local queue delivers once to each consumer group and retries a thrown handler", async () => {
  const queue = createLocalQueue();
  const seen: string[] = [];
  let attempts = 0;
  queue.subscribe("jobs", "jobs", async (message) => {
    attempts += 1;
    if (attempts === 1) {
      throw new Error("try again");
    }
    seen.push(new TextDecoder().decode(message.body));
    expect(message.headers.traceparent).toBe("00-abc");
  });
  queue.subscribe("jobs", "other", async () => {
    seen.push("other");
  });

  await queue.publish("jobs", new TextEncoder().encode("export"), {
    traceparent: "00-abc",
  });
  await queue.deliver();
  expect(seen).toEqual(["other"]);
  expect(attempts).toBe(1);
  await queue.deliver();
  expect(seen).toEqual(["other", "export"]);
  await queue.deliver();
  expect(attempts).toBe(2);
});

test("local queue holds a message published before its group subscribes", async () => {
  const queue = createLocalQueue();
  const seen: string[] = [];
  await queue.publish("emails", new TextEncoder().encode("digest"));
  queue.subscribe("emails", "email", async (message) => {
    seen.push(message.id);
  });
  await queue.deliver();
  expect(seen).toHaveLength(1);
  await queue.deliver();
  expect(seen).toHaveLength(1);
});

test("local queue rejects a second handler for the same consumer group", () => {
  const queue = createLocalQueue();
  queue.subscribe("emails", "email", async () => undefined);
  expect(() =>
    queue.subscribe("emails", "email", async () => undefined),
  ).toThrow("already subscribed");
});

test("cron simulator fires interval and daily UTC jobs from the clock and retries a throw", async () => {
  const clock = manualClock(new Date("2024-06-01T15:00:00.000Z"));
  const ran: string[] = [];
  let sweeperAttempts = 0;
  const simulator = createCronSimulator(clock, [
    {
      name: "outbox-relay",
      schedule: { everyMs: minute },
      run: async () => {
        ran.push("outbox-relay");
      },
    },
    {
      name: "digest-emails",
      schedule: { everyMs: 86_400_000, atUtc: { hour: 16, minute: 0 } },
      run: async () => {
        ran.push("digest-emails");
      },
    },
    {
      name: "lease-sweeper",
      schedule: { everyMs: minute },
      run: async () => {
        sweeperAttempts += 1;
        if (sweeperAttempts === 1) {
          throw new Error("down");
        }
        ran.push("lease-sweeper");
      },
    },
  ]);

  expect(await simulator.tick()).toEqual([]);
  clock.advance(minute);
  expect(await simulator.tick()).toEqual(["outbox-relay"]);
  expect(sweeperAttempts).toBe(1);
  expect(await simulator.tick()).toEqual(["lease-sweeper"]);
  clock.set(new Date("2024-06-01T16:00:00.000Z"));
  expect(await simulator.tick()).toEqual([
    "outbox-relay",
    "digest-emails",
    "lease-sweeper",
  ]);
  expect(await simulator.tick()).toEqual([]);
  clock.set(new Date("2024-06-02T16:00:00.000Z"));
  expect(await simulator.tick()).toContain("digest-emails");
});

test("T-67 API key hash is SHA-256 of the pepper material and verifies in constant time", () => {
  const hash = hashApiKey("v1:pepper", "secret");
  expect(hash.pepperVersion).toBe("v1");
  expect(Buffer.from(hash.hash).toString("hex")).toBe(
    "744a9101f7182a6ae0d978121ff74e33cac8d2832579c0637c1c37e9bbb6c065",
  );
  expect(verifyApiKey("v1:pepper", "secret", hash)).toBe(true);
  expect(verifyApiKey("v1:pepper", "other", hash)).toBe(false);
  expect(verifyApiKey("v2:pepper", "secret", hash)).toBe(false);
  expect(hashApiKey("v2:pepper", "secret").pepperVersion).toBe("v2");
  expect(() => hashApiKey("pepper", "secret")).toThrow(CryptoError);
});

test("T-67 encrypts with the first ENCRYPTION_KEY, decrypts an older kid, and rejects a short tag", () => {
  const key = `k1:${Buffer.alloc(32, 7).toString("base64")}`;
  const wrong = `k1:${Buffer.alloc(32, 9).toString("base64")}`;
  const later = `k2:${Buffer.alloc(32, 8).toString("base64")}`;
  const plaintext = new TextEncoder().encode("webhook-secret");
  const encoded = encryptSecret(`${key},${later}`, plaintext);
  const again = encryptSecret(key, plaintext);

  expect(readNonce(encoded)).toHaveLength(12);
  expect(
    Buffer.from(readNonce(encoded)).equals(Buffer.from(readNonce(again))),
  ).toBe(false);
  expect(decryptSecret(key, encoded)).toEqual(plaintext);
  expect(decryptSecret(`${later},${key}`, encoded)).toEqual(plaintext);
  expect(encoded.startsWith("k1:")).toBe(true);

  const separator = encoded.indexOf(":");
  const packed = Buffer.from(encoded.slice(separator + 1), "base64");
  const last = packed.length - 1;
  const byte = packed[last];
  if (byte === undefined) {
    throw new Error("ciphertext is empty");
  }
  packed[last] = byte ^ 0xff;
  const tampered = `${encoded.slice(0, separator + 1)}${packed.toString("base64")}`;
  expect(() => decryptSecret(key, tampered)).toThrow(CryptoError);
  expect(() => decryptSecret(wrong, encoded)).toThrow(CryptoError);
  expect(() => decryptSecret(later, encoded)).toThrow(CryptoError);
  const shortTag = Buffer.concat([Buffer.alloc(12, 1), Buffer.alloc(15, 2)]);
  expect(() => decryptSecret(key, `k1:${shortTag.toString("base64")}`)).toThrow(
    CryptoError,
  );
});
