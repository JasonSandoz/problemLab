import type { AppError } from "./app-error";
import type { ErrorCode } from "./catalog";
import { redact } from "../observability/redact";

export type ErrorEnvelope = {
  error: {
    code: ErrorCode;
    message: string;
    request_id: string;
    details?: Record<string, unknown>;
  };
};

/** API §1 error body. No stack, no secret-named fields. */
export function errorEnvelope(
  error: AppError,
  requestId: string,
): ErrorEnvelope {
  const body: ErrorEnvelope["error"] = {
    code: error.code,
    message: error.message,
    request_id: requestId,
  };
  if (error.details !== undefined) {
    body.details = redact(error.details);
  }
  return { error: body };
}
