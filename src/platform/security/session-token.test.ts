import { expect, test } from "vitest";
import { hashSessionToken, verifySessionToken } from "./crypto";

test("T-67 session tokens are SHA-256 hex and compared in constant time", () => {
  const token = "raw-session-token";
  const stored = hashSessionToken(token);
  expect(stored).toMatch(/^[0-9a-f]{64}$/);
  expect(verifySessionToken(token, stored)).toBe(true);
  expect(verifySessionToken("other-token", stored)).toBe(false);
  expect(verifySessionToken(token, "abcd")).toBe(false);
  expect(verifySessionToken(token, stored.toUpperCase())).toBe(false);
});
