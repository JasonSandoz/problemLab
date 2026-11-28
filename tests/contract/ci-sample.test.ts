import { expect, test } from "vitest";
import { z } from "zod";

const sampleContract = z.object({
  ok: z.literal(true),
});

test("sample contract accepts a valid payload and rejects an invalid one", () => {
  expect(sampleContract.parse({ ok: true })).toEqual({ ok: true });
  expect(sampleContract.safeParse({ ok: false }).success).toBe(false);
});
