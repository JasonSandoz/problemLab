# AMD-0030: Nested transaction semantics are unspecified

Status: proposed
Raised by: coding agent in IMP-004
Affected IDs: IMP-004, ADR-104, ARCHITECTURE §7.1, ARCHITECTURE §9

Problem: IMP-004 adds a transaction helper. ARCHITECTURE says a use case commits state, audit, and the outbox in one transaction, and that a failed request leaves no partial writes. Neither ARCHITECTURE nor DATABASE says what happens when code calls the helper again while that transaction is open.

Options:
A) Reject the inner call. One transaction per use case.
B) Savepoint. An inner failure rolls back only the savepoint; the outer transaction can still commit.
C) Join. The inner call uses the same transaction, and only the outer commit or rollback is real.

Recommendation: A, unless a later use case needs a partial rollback inside one request. B and C are different behaviors, and picking one now would be a guess.

Impact: `src/platform/db/transaction.ts` implements commit-on-return and rollback-on-throw only. No nested call, savepoint, or join. No nested test. The helper can grow after this amendment is accepted.
