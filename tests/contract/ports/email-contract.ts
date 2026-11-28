import { expect, test } from "vitest";
import type { EmailPort } from "../../../src/platform/ports/email";

/** Email contract. IMP-006.d runs the same function against Resend. */
export function registerEmailContract(
  load: () => EmailPort,
  read: (to: string) => Promise<{ subject: string; text: string } | null>,
): void {
  test("send delivers a message the mailbox can read back", async () => {
    const email = load();
    const to = `agent-${crypto.randomUUID()}@example.com`;
    await email.send({
      from: "noreply@example.com",
      to,
      subject: "Magic link",
      text: "Your sign-in link is ready.",
    });
    const message = await read(to);
    expect(message).toEqual({
      subject: "Magic link",
      text: "Your sign-in link is ready.",
    });
  });
}
