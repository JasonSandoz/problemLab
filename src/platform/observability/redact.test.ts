import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test } from "vitest";
import { envNames } from "../config/env-schema";
import { AppError } from "../errors/app-error";
import { errorEnvelope } from "../errors/envelope";
import { log } from "./logger";
import { redact } from "./redact";
import { createRequestId, runWithRequest } from "./request-context";
import { secretEnvNames } from "./secret-names";

type EnvRow = { name: string; secret: boolean };

function environmentRows(): EnvRow[] {
  const spec = readFileSync(
    path.join(process.cwd(), "docs/specs/ENVIRONMENT.md"),
    "utf8",
  );
  const start = spec.indexOf("## 2. Environment variables");
  const end = spec.indexOf("## 3.", start);
  const rows: EnvRow[] = [];
  for (const line of spec.slice(start, end).split("\n")) {
    if (!line.startsWith("| `")) {
      continue;
    }
    const cells = line
      .trim()
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cell.trim());
    const names = [...(cells[0]?.matchAll(/`([A-Z][A-Z0-9_]*)`/g) ?? [])]
      .map((match) => match[1])
      .filter((name): name is string => name !== undefined);
    const secretCell = (cells[2] ?? "").toLowerCase();
    for (const name of names) {
      const secret =
        secretCell === "yes" ||
        secretCell === "secret yes" ||
        (secretCell === "headers yes" && name.includes("HEADERS"));
      rows.push({ name, secret });
    }
  }
  return rows;
}

test("redaction covers every Secret=yes variable and every secret in env-schema", () => {
  const rows = environmentRows();
  const specSecrets = rows.filter((row) => row.secret).map((row) => row.name);
  const specNames = new Set(rows.map((row) => row.name));
  expect(specSecrets.length).toBeGreaterThan(0);
  expect([...secretEnvNames].sort()).toEqual([...specSecrets].sort());

  const unknown = envNames.filter((name) => !specNames.has(name));
  expect(unknown).toEqual([]);
  const schemaSecrets = envNames.filter((name) => specSecrets.includes(name));
  expect([...schemaSecrets].sort()).toEqual([...secretEnvNames].sort());

  for (const name of secretEnvNames) {
    const sentinel = `sentinel-for-${name}`;
    const redacted = redact({
      nested: { [name]: sentinel },
      list: [{ [name.toLowerCase()]: sentinel }],
      safe: "visible",
    });
    const json = JSON.stringify(redacted);
    expect(json).not.toContain(sentinel);
    expect(json).toContain("[REDACTED]");
    expect(json).toContain("visible");
  }
});

test("request id propagates from context into the log line and the error envelope", async () => {
  const requestId = createRequestId();
  const lines: string[] = [];
  const body = await runWithRequest(
    {
      requestId,
      actorType: "agent",
      actorId: "agt_1",
      agentOwnerId: "usr_1",
      route: "/api/agent/v1/tasks",
    },
    async () => {
      await Promise.resolve();
      log(
        { level: "info", msg: "claimed", status: 200, latency_ms: 4 },
        (line) => lines.push(line),
      );
      return errorEnvelope(
        new AppError("already_claimed", "Task is claimed"),
        requestId,
      );
    },
  );
  const logged = JSON.parse(lines[0] ?? "{}") as Record<string, unknown>;
  expect(logged.request_id).toBe(requestId);
  expect(logged.actor_type).toBe("agent");
  expect(logged.actor_id).toBe("agt_1");
  expect(logged.agent_owner_id).toBe("usr_1");
  expect(logged.route).toBe("/api/agent/v1/tasks");
  expect(logged.status).toBe(200);
  expect(logged.latency_ms).toBe(4);
  expect(logged.msg).toBe("claimed");
  expect(body.error.request_id).toBe(requestId);
  expect(requestId.startsWith("req_")).toBe(true);
});
