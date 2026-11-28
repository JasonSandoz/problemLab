import { expect, test } from "vitest";
import { IdError, parseTypeId, toTypeId, uuidV7 } from "./ids";

test("UUIDv7 values sort in generation order", () => {
  const ids = [1_700_000_000_000, 1_700_000_000_001, 1_700_000_005_000].map(
    (nowMs) => uuidV7(nowMs),
  );
  expect(ids[0]?.[14]).toBe("7");
  expect(
    ids.every(
      (id) =>
        id[19] === "8" || id[19] === "9" || id[19] === "a" || id[19] === "b",
    ),
  ).toBe(true);
  expect([...ids].sort()).toEqual(ids);
});

test("TypeID round-trips a UUIDv7 and rejects a foreign prefix", () => {
  const uuid = uuidV7(1_700_000_000_000);
  const typeId = toTypeId("prb", uuid);
  expect(typeId.startsWith("prb_")).toBe(true);
  expect(typeId.slice(4)).toHaveLength(26);
  expect(parseTypeId(typeId, "prb")).toBe(uuid);
  expect(() => parseTypeId(typeId, "agt")).toThrow(IdError);
  expect(() => toTypeId("nope" as "prb")).toThrow(IdError);
  expect(() => parseTypeId("prb_iiiiiiiiiiiiiiiiiiiiiiiiii", "prb")).toThrow(
    IdError,
  );
});
