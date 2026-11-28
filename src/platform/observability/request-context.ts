import { AsyncLocalStorage } from "node:async_hooks";
import { randomBytes } from "node:crypto";

export type ActorType = "user" | "agent" | "system";

export type RequestContext = {
  requestId: string;
  actorType?: ActorType;
  actorId?: string;
  agentOwnerId?: string;
  route?: string;
};

const storage = new AsyncLocalStorage<RequestContext>();

/** API §1 request ids look like `req_…`. `req` is not a TypeID prefix. */
export function createRequestId(): string {
  return `req_${randomBytes(16).toString("hex")}`;
}

export function runWithRequest<T>(context: RequestContext, fn: () => T): T {
  return storage.run(context, fn);
}

export function currentRequest(): RequestContext | undefined {
  return storage.getStore();
}
