import { randomUUID } from "node:crypto";
import type { QueueMessage, QueuePort } from "../../ports/queue";

export class LocalQueueError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LocalQueueError";
  }
}

interface Subscriber {
  handle: (message: QueueMessage) => Promise<void>;
}

interface StoredMessage {
  id: string;
  topic: string;
  body: Uint8Array;
  headers: Record<string, string>;
  /** Groups subscribed when the message was first eligible for delivery. */
  audience: Set<string>;
  acked: Set<string>;
  failedThisPass: Set<string>;
}

export interface LocalQueue extends QueuePort {
  /** Attempt delivery of unacked messages. A thrown handler is retried on a later call. */
  deliver(): Promise<void>;
}

/**
 * In-process at-least-once queue (QUEUE_PROVIDER=local).
 * A message is kept until every group in its audience has returned.
 * Groups that subscribe after the audience is chosen do not receive that message.
 * A message published before any group exists is given to the groups that subscribe next.
 */
export function createLocalQueue(): LocalQueue {
  const subscribers = new Map<string, Subscriber>();
  const messages: StoredMessage[] = [];
  let chain: Promise<void> = Promise.resolve();

  function subscriptionKey(topic: string, group: string): string {
    return `${topic}\0${group}`;
  }

  function groupsFor(topic: string): string[] {
    const groups: string[] = [];
    for (const key of subscribers.keys()) {
      const separator = key.indexOf("\0");
      if (key.slice(0, separator) === topic) {
        groups.push(key.slice(separator + 1));
      }
    }
    return groups;
  }

  function assignAudience(message: StoredMessage): void {
    if (message.audience.size > 0) {
      return;
    }
    for (const group of groupsFor(message.topic)) {
      message.audience.add(group);
    }
  }

  async function deliverOnce(): Promise<void> {
    for (const message of messages) {
      message.failedThisPass = new Set();
      assignAudience(message);
    }
    for (const message of messages) {
      for (const group of message.audience) {
        if (message.acked.has(group) || message.failedThisPass.has(group)) {
          continue;
        }
        const subscriber = subscribers.get(
          subscriptionKey(message.topic, group),
        );
        if (subscriber === undefined) {
          continue;
        }
        try {
          await subscriber.handle({
            id: message.id,
            topic: message.topic,
            body: new Uint8Array(message.body),
            headers: { ...message.headers },
          });
          message.acked.add(group);
        } catch {
          message.failedThisPass.add(group);
        }
      }
    }
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      const message = messages[index];
      if (
        message !== undefined &&
        message.audience.size > 0 &&
        message.acked.size === message.audience.size
      ) {
        messages.splice(index, 1);
      }
    }
  }

  return {
    async publish(topic, body, headers = {}) {
      if (topic.length === 0) {
        throw new LocalQueueError("topic is empty");
      }
      const message: StoredMessage = {
        id: randomUUID(),
        topic,
        body: new Uint8Array(body),
        headers: { ...headers },
        audience: new Set(groupsFor(topic)),
        acked: new Set(),
        failedThisPass: new Set(),
      };
      messages.push(message);
      return message.id;
    },

    subscribe(topic, group, handle) {
      if (topic.length === 0 || group.length === 0) {
        throw new LocalQueueError("topic and group are required");
      }
      const key = subscriptionKey(topic, group);
      if (subscribers.has(key)) {
        throw new LocalQueueError("consumer group is already subscribed");
      }
      subscribers.set(key, { handle });
      for (const message of messages) {
        if (message.topic === topic && message.audience.size === 0) {
          message.audience.add(group);
        }
      }
    },

    deliver() {
      const run = chain.then(() => deliverOnce());
      chain = run.then(
        () => undefined,
        () => undefined,
      );
      return run;
    },
  };
}
