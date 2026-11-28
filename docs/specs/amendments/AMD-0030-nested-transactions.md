# AMD-0030: Nested transaction semantics are unspecified

Status: accepted (option A) · Date: 2026-11-27
Raised by: coding agent in IMP-004
Accepted by: the user, via Lead Engineer ("go with your recommendations: … AMD-0030 A")
Affected IDs: IMP-004, IMP-009, ADR-104, ARCHITECTURE §7.1, ARCHITECTURE §9, T-59, AGENTS §2 rule 7
Recorded in: DECISIONS.md §4.1 (ADR-104 updated)

Problem: IMP-004 adds a transaction helper. ARCHITECTURE says a use case commits state, audit, and the outbox in one transaction, and that a failed request leaves no partial writes. Neither ARCHITECTURE nor DATABASE says what happens when code calls the helper again while that transaction is open.

Options:
A) Reject the inner call. One transaction per use case.
B) Savepoint. An inner failure rolls back only the savepoint; the outer transaction can still commit.
C) Join. The inner call uses the same transaction, and only the outer commit or rollback is real.

Recommendation: A, unless a later use case needs a partial rollback inside one request. B and C are different behaviors, and picking one now would be a guess.

Decision (accepted, option A): calling the platform transaction helper while a transaction is already open rejects with a typed error, `NestedTransactionError`. The helper does not join the open transaction and does not create a savepoint. A savepoint helper is deferred: if it is ever added, it must be a separate, explicitly opt-in helper, which requires a new amendment.

Impact: `src/platform/db` transaction helper implements commit-on-return, rollback-on-throw, and nested-call rejection (T-59). No savepoint or join. ARCHITECTURE §7.1 and §9, ADR-104, AGENTS.md, TESTING_STRATEGY, and IMP-004 done criteria are updated.
