import { connect } from "node:net";
import "server-only";
import type { Env } from "../../config/env-schema";
import type { EmailPort, OutboundEmail } from "../../ports/email";

export function createMailpitEmail(env: Pick<Env, "SMTP_URL">): EmailPort {
  if (env.SMTP_URL === undefined) {
    throw new Error("SMTP_URL is required for the Mailpit adapter");
  }
  const url = new URL(env.SMTP_URL);
  if (url.protocol !== "smtp:") {
    throw new Error("SMTP_URL must be an smtp URL");
  }
  const port = url.port === "" ? 25 : Number(url.port);
  return {
    send(message) {
      rejectHeaderBreaks(message);
      return smtpSend(url.hostname, port, message);
    },
  };
}

function rejectHeaderBreaks(message: OutboundEmail): void {
  for (const value of [message.from, message.to, message.subject]) {
    if (value.includes("\r") || value.includes("\n")) {
      throw new Error("email header fields cannot contain line breaks");
    }
  }
}

function smtpSend(
  host: string,
  port: number,
  message: OutboundEmail,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const socket = connect({ host, port });
    const commands = [
      "EHLO problemlab\r\n",
      `MAIL FROM:<${message.from}>\r\n`,
      `RCPT TO:<${message.to}>\r\n`,
      "DATA\r\n",
      messageData(message),
      "QUIT\r\n",
    ];
    let buffer = "";
    let stage = 0;
    let settled = false;

    function finish(error?: Error): void {
      if (settled) {
        return;
      }
      settled = true;
      socket.destroy();
      if (error === undefined) {
        resolve();
      } else {
        reject(error);
      }
    }

    socket.setTimeout(5_000, () => finish(new Error("SMTP timed out")));
    socket.on("error", (error) => finish(error));
    socket.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split("\r\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!/^\d{3} /.test(line)) {
          continue;
        }
        const code = Number(line.slice(0, 3));
        if (code >= 400) {
          finish(new Error(`SMTP ${line}`));
          return;
        }
        const command = commands[stage];
        if (command === undefined) {
          finish();
          return;
        }
        socket.write(command);
        stage += 1;
      }
    });
  });
}

function messageData(message: OutboundEmail): string {
  const text = message.text
    .replaceAll("\r\n", "\n")
    .replaceAll("\n", "\r\n")
    .split("\r\n")
    .map((line) => (line.startsWith(".") ? `.${line}` : line))
    .join("\r\n");
  return [
    `From: ${message.from}`,
    `To: ${message.to}`,
    `Subject: ${message.subject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "",
    text,
    ".",
    "",
  ].join("\r\n");
}
