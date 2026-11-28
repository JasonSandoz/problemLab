import { randomBytes } from "node:crypto";
import { isTypeIdPrefix, type Ids, type TypeIdPrefix } from "../ports/ids";

const CROCKFORD = "0123456789abcdefghjkmnpqrstvwxyz";
const ZERO = BigInt(0);
const TWO = BigInt(2);
const THREE = BigInt(3);
const FIVE = BigInt(5);
const EIGHT = BigInt(8);
const BYTE = BigInt(0xff);
const FIVE_BITS = BigInt(0x1f);
const UUID_BITS = BigInt(128);

export class IdError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IdError";
  }
}

export function uuidV7(
  nowMs = Date.now(),
  random: Uint8Array = randomBytes(10),
): string {
  if (!Number.isInteger(nowMs) || nowMs < 0 || nowMs > 0xff_ffff_ffff_ffff) {
    throw new IdError("UUIDv7 timestamp is out of range");
  }
  if (random.length < 10) {
    throw new IdError("UUIDv7 randomness must be at least 10 bytes");
  }
  const bytes = new Uint8Array(16);
  const timestamp = BigInt(nowMs);
  bytes[0] = Number((timestamp >> BigInt(40)) & BYTE);
  bytes[1] = Number((timestamp >> BigInt(32)) & BYTE);
  bytes[2] = Number((timestamp >> BigInt(24)) & BYTE);
  bytes[3] = Number((timestamp >> BigInt(16)) & BYTE);
  bytes[4] = Number((timestamp >> EIGHT) & BYTE);
  bytes[5] = Number(timestamp & BYTE);
  bytes[6] = 0x70 | (random[0]! & 0x0f);
  bytes[7] = random[1]!;
  bytes[8] = 0x80 | (random[2]! & 0x3f);
  bytes[9] = random[3]!;
  bytes[10] = random[4]!;
  bytes[11] = random[5]!;
  bytes[12] = random[6]!;
  bytes[13] = random[7]!;
  bytes[14] = random[8]!;
  bytes[15] = random[9]!;
  return formatUuid(bytes);
}

export function toTypeId(prefix: TypeIdPrefix, uuid = uuidV7()): string {
  requirePrefix(prefix);
  return `${prefix}_${encodeUuid(parseUuid(uuid))}`;
}

export function parseTypeId(value: string, prefix: TypeIdPrefix): string {
  requirePrefix(prefix);
  const separator = value.indexOf("_");
  if (separator <= 0 || value.indexOf("_", separator + 1) !== -1) {
    throw new IdError("TypeID must be prefix_suffix");
  }
  const found = value.slice(0, separator);
  if (found !== prefix) {
    throw new IdError("TypeID prefix does not match");
  }
  const suffix = value.slice(separator + 1);
  if (suffix.length !== 26) {
    throw new IdError("TypeID suffix must be 26 characters");
  }
  return formatUuid(decodeSuffix(suffix));
}

export function createIds(nowMs: () => number = Date.now): Ids {
  return {
    uuidV7: () => uuidV7(nowMs()),
    typeId: (prefix) => toTypeId(prefix, uuidV7(nowMs())),
    parseTypeId,
  };
}

function requirePrefix(prefix: string): asserts prefix is TypeIdPrefix {
  if (!isTypeIdPrefix(prefix)) {
    throw new IdError("TypeID prefix is not allowed");
  }
}

function formatUuid(bytes: Uint8Array): string {
  const hex = Buffer.from(bytes).toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function parseUuid(uuid: string): Uint8Array {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(uuid)
  ) {
    throw new IdError("UUID is not canonical");
  }
  return Buffer.from(uuid.replaceAll("-", ""), "hex");
}

function encodeUuid(bytes: Uint8Array): string {
  let value = ZERO;
  for (const byte of bytes) {
    value = (value << EIGHT) | BigInt(byte);
  }
  value <<= TWO;
  let suffix = "";
  for (let index = 0; index < 26; index += 1) {
    const shift = BigInt(125 - index * 5);
    suffix += CROCKFORD[Number((value >> shift) & FIVE_BITS)];
  }
  return suffix;
}

function decodeSuffix(suffix: string): Uint8Array {
  let value = ZERO;
  for (const char of suffix) {
    const index = CROCKFORD.indexOf(char);
    if (index < 0) {
      throw new IdError("TypeID suffix is not base32");
    }
    value = (value << FIVE) | BigInt(index);
  }
  if (value >> UUID_BITS !== ZERO || (value & THREE) !== ZERO) {
    throw new IdError("TypeID suffix overflows a UUID");
  }
  value >>= TWO;
  const bytes = new Uint8Array(16);
  for (let index = 15; index >= 0; index -= 1) {
    bytes[index] = Number(value & BYTE);
    value >>= EIGHT;
  }
  return bytes;
}
