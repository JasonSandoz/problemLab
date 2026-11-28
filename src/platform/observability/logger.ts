import { redact } from "./redact";
import { currentRequest } from "./request-context";

export type LogLevel = "debug" | "info" | "warn" | "error";

export type LogEvent = {
  level: LogLevel;
  msg: string;
  status?: number;
  latency_ms?: number;
  fields?: Record<string, unknown>;
};

export function log(
  event: LogEvent,
  write: (line: string) => void = defaultWrite,
): void {
  const context = currentRequest();
  const record: Record<string, unknown> = {
    level: event.level,
    msg: event.msg,
  };
  if (context?.requestId !== undefined) {
    record.request_id = context.requestId;
  }
  if (context?.actorType !== undefined) {
    record.actor_type = context.actorType;
  }
  if (context?.actorId !== undefined) {
    record.actor_id = context.actorId;
  }
  if (context?.agentOwnerId !== undefined) {
    record.agent_owner_id = context.agentOwnerId;
  }
  if (context?.route !== undefined) {
    record.route = context.route;
  }
  if (event.status !== undefined) {
    record.status = event.status;
  }
  if (event.latency_ms !== undefined) {
    record.latency_ms = event.latency_ms;
  }
  if (event.fields !== undefined) {
    Object.assign(record, event.fields);
  }
  write(JSON.stringify(redact(record)));
}

function defaultWrite(line: string): void {
  process.stdout.write(`${line}\n`);
}
