import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import { AppError } from "./app-error";
import { errorCatalog } from "./catalog";
import { errorEnvelope } from "./envelope";

test("AppError catalog equals API §7 codes and HTTP statuses", () => {
  const spec = readFileSync(
    path.join(process.cwd(), "docs/specs/API_SPECIFICATION.md"),
    "utf8",
  );
  const start = spec.indexOf("## 7. Error catalog");
  const end = spec.indexOf("## 8.", start);
  const section = spec.slice(start, end);
  const fromSpec = new Map<string, number>();
  for (const line of section.split("\n")) {
    const row = /^\|\s*(\d{3})\s*\|\s*(.*?)\s*\|/.exec(line);
    if (row === null) {
      continue;
    }
    const status = Number(row[1]);
    for (const match of row[2]?.matchAll(/`([a-z][a-z0-9_]*)`/g) ?? []) {
      const code = match[1];
      if (code !== undefined) {
        fromSpec.set(code, status);
      }
    }
  }
  const fromCatalog = new Map(Object.entries(errorCatalog));
  expect(fromCatalog).toEqual(fromSpec);
});

test("error envelope matches API §1 and omits stack traces", () => {
  const error = new AppError("validation_failed", "Handle is invalid", {
    fields: { handle: "too short" },
    AUTH_SECRET: "should-not-leak",
  });
  const body = errorEnvelope(error, "req_abc");
  expect(body).toEqual({
    error: {
      code: "validation_failed",
      message: "Handle is invalid",
      request_id: "req_abc",
      details: {
        fields: { handle: "too short" },
        AUTH_SECRET: "[REDACTED]",
      },
    },
  });
  expect(JSON.stringify(body)).not.toContain("should-not-leak");
  expect(JSON.stringify(body)).not.toContain("stack");
  expect(error.status).toBe(422);
});
