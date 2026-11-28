/**
 * Topics and consumer groups (ARCHITECTURE §7.2, ADR-107).
 * Delivery is at-least-once. The port does not delay messages;
 * ARCHITECTURE §7.3 schedules `webhook-retry` when a queue has no delay.
 */

export const queueTopics = [
  "domain-events",
  "webhook-deliveries",
  "emails",
  "jobs",
] as const;

export type QueueTopic = (typeof queueTopics)[number];

export interface QueueMessage {
  id: string;
  topic: string;
  body: Uint8Array;
  headers: Readonly<Record<string, string>>;
}

export interface QueuePort {
  publish(
    topic: string,
    body: Uint8Array,
    headers?: Readonly<Record<string, string>>,
  ): Promise<string>;

  /**
   * One handler represents the consumer group in-process.
   * A second subscription for the same topic and group is an error.
   */
  subscribe(
    topic: string,
    group: string,
    handle: (message: QueueMessage) => Promise<void>,
  ): void;
}
