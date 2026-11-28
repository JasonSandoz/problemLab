/** Outbound mail (ADR-112). Local delivery is Mailpit; Resend is IMP-006.d. */
export interface OutboundEmail {
  from: string;
  to: string;
  subject: string;
  text: string;
}

export interface EmailPort {
  send(message: OutboundEmail): Promise<void>;
}
