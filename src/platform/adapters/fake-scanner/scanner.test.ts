import { expect, test } from "vitest";
import { createFakeScanner } from "./scanner";

const scanner = createFakeScanner("fake");

test("fake scanner flags a filename that contains EICAR", async () => {
  await expect(
    scanner.readStatus({
      bucket: "problemlab-artifacts",
      key: "raw/EICAR.com",
    }),
  ).resolves.toBe("quarantined");
  await expect(
    scanner.readStatus({
      bucket: "problemlab-artifacts",
      key: "raw/notes-EICAR.txt",
    }),
  ).resolves.toBe("quarantined");
});

test("fake scanner rejects vendor and clamav modes", () => {
  expect(() => createFakeScanner("vendor")).toThrow("SCANNER_MODE=fake");
  expect(() => createFakeScanner("clamav")).toThrow("SCANNER_MODE=fake");
});

test("fake scanner marks other filenames clean", async () => {
  await expect(
    scanner.readStatus({
      bucket: "problemlab-artifacts",
      key: "raw/notes.txt",
    }),
  ).resolves.toBe("clean");
  await expect(
    scanner.readStatus({
      bucket: "problemlab-artifacts",
      key: "EICAR/report.txt",
    }),
  ).resolves.toBe("clean");
});
