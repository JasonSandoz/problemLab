import { secretEnvNames } from "./secret-names";

const secretKeys = new Set(secretEnvNames.map((name) => name.toLowerCase()));

/** Replace secret-named fields. Does not copy Error stacks. */
export function redact<T>(value: T): T {
  return walk(value) as T;
}

function walk(value: unknown): unknown {
  if (value instanceof Error) {
    return { name: value.name, message: walk(value.message) };
  }
  if (Array.isArray(value)) {
    return value.map((item) => walk(item));
  }
  if (value !== null && typeof value === "object") {
    const redacted: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value)) {
      redacted[key] = secretKeys.has(key.toLowerCase())
        ? "[REDACTED]"
        : walk(child);
    }
    return redacted;
  }
  return value;
}
