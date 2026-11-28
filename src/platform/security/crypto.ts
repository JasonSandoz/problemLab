import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

const NONCE_BYTES = 12;
const TAG_BYTES = 16;
const KEY_BYTES = 32;

export class CryptoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CryptoError";
  }
}

export interface EncryptionKey {
  kid: string;
  key: Uint8Array;
}

export interface ApiKeyHash {
  hash: Uint8Array;
  pepperVersion: string;
}

/**
 * SHA-256(pepper ‖ secret). `API_KEY_PEPPER` is `<version>:<pepper>`
 * (`v1:…`). The `v1:` prefix is not hashed. `pepperVersion` is what the
 * caller stores as `pepper_v` (SECURITY §12, DATABASE `secret_hash`).
 */
export function hashApiKey(pepper: string, secret: string): ApiKeyHash {
  const match = /^v([1-9]\d*):(\S+)$/.exec(pepper);
  const version = match?.[1];
  const material = match?.[2];
  if (version === undefined || material === undefined) {
    throw new CryptoError("API_KEY_PEPPER must be versioned as v1:…");
  }
  const hash = createHash("sha256")
    .update(material, "utf8")
    .update(secret, "utf8")
    .digest();
  return { hash: new Uint8Array(hash), pepperVersion: `v${version}` };
}

/** SHA-256 of the raw session token, lowercase hex (SECURITY §7, AMD-0031). */
export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

/** Constant-time compare of a session token with its stored SHA-256 hex. */
export function verifySessionToken(token: string, storedHex: string): boolean {
  const computed = Buffer.from(hashSessionToken(token), "hex");
  if (!/^[0-9a-f]{64}$/.test(storedHex)) {
    return false;
  }
  return timingSafeEqual(computed, Buffer.from(storedHex, "hex"));
}

/** Constant-time check of a stored `{ hash, pepperVersion }` against the current pepper. */
export function verifyApiKey(
  pepper: string,
  secret: string,
  stored: ApiKeyHash,
): boolean {
  const computed = hashApiKey(pepper, secret);
  if (computed.hash.length !== stored.hash.length) {
    return false;
  }
  const hashMatches = timingSafeEqual(computed.hash, stored.hash);
  return computed.pepperVersion === stored.pepperVersion && hashMatches;
}

/**
 * AES-256-GCM (SECURITY classification table, ARCHITECTURE §10).
 * Ciphertext is `kid:` plus base64(12-byte nonce ‖ ciphertext ‖ 16-byte tag).
 */
export function encryptSecret(
  encryptionKey: string,
  plaintext: Uint8Array,
): string {
  const current = parseEncryptionKeys(encryptionKey)[0];
  if (current === undefined) {
    throw new CryptoError("ENCRYPTION_KEY is empty");
  }
  const nonce = randomBytes(NONCE_BYTES);
  const cipher = createCipheriv("aes-256-gcm", current.key, nonce);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const tag = cipher.getAuthTag();
  const packed = Buffer.concat([nonce, ciphertext, tag]);
  return `${current.kid}:${packed.toString("base64")}`;
}

export function decryptSecret(
  encryptionKey: string,
  encoded: string,
): Uint8Array {
  const separator = encoded.indexOf(":");
  if (separator <= 0) {
    throw new CryptoError("ciphertext is missing a key id");
  }
  const kid = encoded.slice(0, separator);
  const key = parseEncryptionKeys(encryptionKey).find(
    (entry) => entry.kid === kid,
  );
  if (key === undefined) {
    throw new CryptoError("ciphertext key id is not in ENCRYPTION_KEY");
  }
  const packed = Buffer.from(encoded.slice(separator + 1), "base64");
  if (packed.length < NONCE_BYTES + TAG_BYTES) {
    throw new CryptoError("ciphertext is truncated");
  }
  const nonce = packed.subarray(0, NONCE_BYTES);
  const tag = packed.subarray(packed.length - TAG_BYTES);
  const ciphertext = packed.subarray(NONCE_BYTES, packed.length - TAG_BYTES);
  try {
    const decipher = createDecipheriv("aes-256-gcm", key.key, nonce, {
      authTagLength: TAG_BYTES,
    });
    decipher.setAuthTag(tag);
    return new Uint8Array(
      Buffer.concat([decipher.update(ciphertext), decipher.final()]),
    );
  } catch {
    throw new CryptoError("ciphertext failed authentication");
  }
}

export function readNonce(encoded: string): Uint8Array {
  const separator = encoded.indexOf(":");
  if (separator <= 0) {
    throw new CryptoError("ciphertext is missing a key id");
  }
  const packed = Buffer.from(encoded.slice(separator + 1), "base64");
  if (packed.length < NONCE_BYTES + TAG_BYTES) {
    throw new CryptoError("ciphertext is truncated");
  }
  return new Uint8Array(packed.subarray(0, NONCE_BYTES));
}

export function parseEncryptionKeys(value: string): EncryptionKey[] {
  if (value.length === 0) {
    throw new CryptoError("ENCRYPTION_KEY is empty");
  }
  return value.split(",").map((part) => {
    const separator = part.indexOf(":");
    if (separator <= 0) {
      throw new CryptoError("ENCRYPTION_KEY must be kid:base64");
    }
    const kid = part.slice(0, separator);
    const encoded = part.slice(separator + 1);
    if (!/^[A-Za-z0-9_-]+$/.test(kid) || !/^[A-Za-z0-9+/]+=*$/.test(encoded)) {
      throw new CryptoError("ENCRYPTION_KEY must be kid:base64");
    }
    const key = Buffer.from(encoded, "base64");
    if (key.length !== KEY_BYTES) {
      throw new CryptoError("ENCRYPTION_KEY must decode to 32 bytes");
    }
    return { kid, key: new Uint8Array(key) };
  });
}
