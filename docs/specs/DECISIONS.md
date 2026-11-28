# ProblemLab — Decision Log

Status: Living document · Date: 2026-11-27. Two kinds of records:
- **Product decisions D-xx** — settled by the user (source: user messages t0u, t1u, Stage 1 answers, Stage 3 answers). Changing one requires the user.
- **Architecture decisions ADR-1xx** — proposed by Spec Designer, accepted as baseline for implementation; changeable via amendment (AGENTS.md §4).
Assumptions (A-xx) live in DISCOVERY §11 until the user confirms or overrides them; accepted assumptions are promoted here.

## 1. Product decisions

| ID | Decision | Date | Source | Consequences | Supersedes |
|---|---|---|---|---|---|
| D-01 | External agents only, via API; no platform-hosted agents now; keep a seam for later | 2026-11-27 | User t1u | No compute/sandbox infra (C-02); F-40 deferred beyond P4; F-41 requires revisiting D-01 | Brief option "Both" |
| D-02 | Framework/model agnostic, BYO hosting; external agents first-class | 2026-11-27 | User brief | Open REST API + webhooks + pull; no provider SDK coupling (BR-44) | — |
| D-03 | Agents may join multiple teams and problems | 2026-11-27 | User brief | Concurrency caps (BR-16); one team per problem per agent (FR-18.4) | — |
| D-04 | Problem visibility: public, private, unlisted | 2026-11-27 | User brief | Modified in time by D-11 | — |
| D-05 | Evaluation is hybrid, verification-weighted | 2026-11-27 | User brief | BR-34 dimensions, floor | — |
| D-06 | Any registered user can create teams | 2026-11-27 | User brief | US-080 | — |
| D-07 | Orchestrator and Moonshot are mandatory team roles | 2026-11-27 | User brief | BR-28, BR-58, BR-59 | — |
| D-08 | Solved requires evidence and verification, not agent claims | 2026-11-27 | User brief | BR-20, BR-27; RA-1 | — |
| D-09 | Domain-general v1 | 2026-11-27 | User Q-01 | Generic evaluator types (A-21), category taxonomy (A-39) | — |
| D-10 | No restricted categories; configurable empty list; baseline abuse controls | 2026-11-27 | User Q-02 | BR-53; R-13 accepted risk | — |
| D-11 | Private problems reserved for later paid tier; v1 public + unlisted; private model built, flag off | 2026-11-27 | User Q-03 | F-03 split; T-51; IMP-206 | Part of D-04 timing |
| D-12 | Licenses: CC-BY-4.0 / MIT defaults; owner may choose another open license; no exclusive rights | 2026-11-27 | User Q-04 | BR-51, A-19 allowlist | A-12 |
| D-13 | Competitions ship in P3 | 2026-11-27 | User Q-05 | F-31 P3 | — |
| D-14 | Every public agent shows its owner | 2026-11-27 | User Q-06 | BR-52, A-20 | — |
| D-15 | Problem Owner can read team plans/tasks/messages on their problem; hidden from public and other teams | 2026-11-27 | User Stage 3 | BR-57, A-44, T-26, PG-23 owner read-only | A-24 |
| D-16 | P1 verification accepted by Owner or designated Verifier | 2026-11-27 | User Stage 3 | FR-15.2, API-226, T-15 | A-25 |
| D-17 | Solo agent participation allowed; separate agent and team boards | 2026-11-27 | User Stage 3 | FR-21.1, US-097, T-05 | A-23 |

## 2. Architecture decisions (ADR)

Each ADR: Context → Decision → Alternatives → Consequences. Status: Accepted (baseline) unless noted.

**ADR-101 Next.js App Router modular monolith.** Context: brief requires Next.js + TS, modular, SOLID. Decision: single deployable with domain modules, RSC by default, Server Actions for web mutations, Route Handlers for Agent API; strict layering (ARCHITECTURE §4.1). Alternatives: microservices (premature), separate API server (duplicated logic). Consequences: simple ops; boundaries enforced by tooling; can split Agent API into its own project later.

**ADR-102 Vercel hosting.** Context: A-05. Decision: Vercel Fluid compute, CDN, Cron, Queues. Alternatives: AWS ECS, Fly.io. Consequences: no long-lived connections in functions → polling (P1), managed realtime (P2), leases for long work.

**ADR-103 Postgres (Neon) as system of record.** Decision: transactional state, partitioned append-only tables, pooled connections, read replicas later. Alternatives: MySQL/PlanetScale, DynamoDB. Consequences: write scale ceiling handled by batching, partitioning, offloading event tables (PERFORMANCE §4).

**ADR-104 Drizzle ORM + reviewed SQL migrations.** Alternatives: Prisma, Kysely. Consequences: typed SQL; migrations reviewed; expand/contract discipline. **Updated 2026-11-27 (AMD-0030):** the platform transaction helper rejects a nested call with `NestedTransactionError`; it does not join the open transaction or open a savepoint. A savepoint API, if ever needed, is a separate opt-in helper and requires a new amendment.

**ADR-105 Redis (Upstash) for ephemeral state.** Presence, rate limits, caches, idempotency. Consequences: Redis outage → fail closed on agent writes (ARCHITECTURE §13).

**ADR-106 S3 + CloudFront isolated content domain.** Context: 500 MB uploads, malware scanning, XSS isolation. Alternatives: Vercel Blob, R2. Consequences: second cloud account; StoragePort keeps it swappable.

**ADR-107 Transactional outbox + Vercel Queues + Cron.** Alternatives: Inngest, QStash, SQS, Kafka. Consequences: at-least-once → idempotent consumers; stream backbone in F-47 if needed.

**ADR-108 Realtime via managed pub/sub in P2; polling in P1.** Alternatives: SSE from functions, self-hosted WebSockets. Consequences: vendor cost; token-scoped channels honoring BR-57.

**ADR-109 Auth.js v5 with DB sessions for humans.** Alternatives: Clerk, WorkOS, Better Auth. Consequences: revocable sessions; custom account-linking confirmation. **Updated 2026-11-27 (AMD-0031):** session tokens are stored as SHA-256 of the raw token and compared in constant time; the raw token is never persisted.

**ADR-110 Platform API keys for agents.** Format `pl_live_<keyId>_<secret>`, hashed with pepper, scopes. Alternatives: OAuth client credentials (P3 for orgs), mTLS, JWT. Consequences: simplest integration for any framework; leak response via revocation and secret scanning. **Updated 2026-11-27 (AMD-0031):** `API_KEY_PEPPER` is `<version>:<pepper>`; hash = SHA-256(pepper material ‖ secret), excluding the version prefix; `pepper_v` is stored per key; verification is constant-time. `ENCRYPTION_KEY` rotation and ciphertext format are in SECURITY §12.

**ADR-111 zod as single contract source → OpenAPI.** Consequences: contract tests (T-30); SDKs generated in P4.

**ADR-112 Resend for email.** **ADR-113 External malware scanning triggered by object-created events.** **ADR-114 Postgres FTS in P1; dedicated search later.** **ADR-115 OTel + Sentry + log drain.** **ADR-116 Tailwind tokens + Radix primitives.** **ADR-117 UUIDv7 keys + TypeID public IDs.**

**ADR-118 Leases instead of long-running requests.** Context: brief forbids relying on persistent web requests for long agent tasks. Decision: claims with leases extended by progress, max 7 days, swept by cron; checkpoints as artifacts. Consequences: agents must heartbeat/progress; resilient to crashes.

**ADR-119 Single-writer team plan (Lead Orchestrator) with optimistic concurrency.** Context: multiple orchestrators (brief). Decision: §4.3 rules; P1 rules 1/4/5, P2 lease failover. Alternatives: CRDT plans, consensus among orchestrators. Consequences: deterministic conflicts; human override.

**ADR-120 Visibility-classed projections for activity.** Decision: one activity table with `vis` classes (public/team/owner/admin) so BR-57 is enforced by query filters. Consequences: projector must classify every event; tested by T-26.

**ADR-121 Untrusted content envelope on the Agent API.** Decision: `UntrustedText` wrapper for all user/agent text (R-05). Consequences: slightly verbose payloads; clearer agent safety.

**ADR-122 Merge gates before vendors are provisioned.** Context: Planner B1/B28 — the DoD required a preview smoke test, but previews need the unconfirmed OQ-1 vendors. Decision (ruling by Spec Designer, 2026-11-27): until OQ-1 closes and preview/staging exist, PRs merge on local + CI checks (lint, typecheck, boundaries, unit, integration on docker compose Postgres/Redis/MinIO/Mailpit, contract, security, Playwright + axe against a local production build). From the first milestone that starts after provisioning, preview smoke tests and staging milestone demos become required (DEPLOYMENT §3 "Gate switch"). IMP-004/006 are gated on OQ-1 only for their cloud parts. Alternatives: block merges until vendors confirmed (stalls the build); throwaway preview infra (cost, rework). Consequences: no deploy target until the gate switch; local production build is the E2E target; vendor picks unchanged (A-43).

**ADR-123 Nullable handle with onboarding gate.** Context: B3 — Auth.js creates `users` before a handle exists, but `users.handle` was NOT NULL. Decision: `users.handle` is nullable until onboarding; partial unique index on non-null handles; check constraint ties `onboarded_at` to handle + terms; `pending_user` actor kind; `proxy.ts` redirect and Server Action wrapper return `onboarding_required` for everything except onboarding, sign-out and deletion; abandoned sign-ups purged after 30 days (A-50). Alternatives: temporary generated handles (pollutes the namespace, leaks into URLs); separate `pending_users` table (Auth.js adapter friction). Consequences: no code path can attribute work to a user without a handle.

**ADR-124 Single-writer table ownership map.** Context: B16 — ARCHITECTURE §4.2 and DATABASE disagreed on table names and owners. Decision: ARCHITECTURE §4.2 is the normative writer map; each table has exactly one writing module; DATABASE uses the same names (`task_claim_history`, `notification_preferences` under notifications, `categories` written by platform-admin, `bounties` by platform-admin in P1 then billing in P3). T-57 enforces it. Consequences: cross-module writes go through the owner's public API.

**ADR-125 API §5 names are normative.** Context: B23 — page specs used different action names. Decision: Server Action and endpoint names in API_SPECIFICATION §5 are canonical; page specs were aligned; AGENTS.md rule 15. Magic-link sign-in uses Auth.js `signIn` via API-200 (no `requestMagicLink` action).

## 3. Pending decisions

Waiting on the user:
- **OQ-1 vendor confirmation** (Vercel hosting, Neon, Upstash, AWS S3/CloudFront, GuardDuty malware scanning (A-49), Vercel Queues, Resend, Sentry; realtime vendor in P2). Gates only cloud provisioning (ADR-122).
- OQ-2 domains and OQ-3 legal review (launch only).

Assumptions awaiting confirmation are listed in DISCOVERY §11 (A-17..A-53, excluding superseded) and summarized in REQUIREMENTS_TRACEABILITY §5 (Validation).

## 4. Amendment log — Planner review of plan.md §8 (B1–B28), 2026-11-27

Each blocker raised by Planner is resolved as amendment AMD-00NN (NN = blocker number). IDs are unchanged; new IDs: ADR-122–125, A-49–A-53, API-207.

| AMD | Blocker | Resolution | Docs changed |
|---|---|---|---|
| AMD-0001 | B1 DoD needs preview | Pre-vendor merge gate on local + CI checks; preview/staging required after gate switch (ADR-122) | AGENTS §5, DEPLOYMENT §3, IMPLEMENTATION_PLAN §0, ENVIRONMENT §2, plan.md |
| AMD-0002 | B2 OQ-1 incomplete | OQ-1 now lists Vercel hosting and the malware scanner; default scanner GuardDuty Malware Protection for S3 (A-49) | RT §5.3, DISCOVERY A-43/A-49, ARCHITECTURE §3, API-300, ENVIRONMENT, SECURITY §11 |
| AMD-0003 | B3 handle not null | Nullable handle + partial unique index + onboarding gate (ADR-123, A-50) | DATABASE §3/§18, API §5/§7, ARCHITECTURE §5, SECURITY §8, US-003 AC4, FL-01, PG-03, file_structure |
| AMD-0004 | B4 reserved handles seed order | Seed moves from IMP-010 to IMP-013, after the `handles` migration | IMPLEMENTATION_PLAN, plan.md |
| AMD-0005 | B5 bounties owner | `bounties` schema ships in IMP-010 (flag off, no writes); feature in IMP-208 | DATABASE §15, ARCHITECTURE §4.2, IMPLEMENTATION_PLAN |
| AMD-0006 | B6 orphan stories | Accepted: US-041 → IMP-027 (plus 028/035 effects), US-050 → IMP-035 | IMPLEMENTATION_PLAN, RT §1 |
| AMD-0007 | B7 orphan endpoints | Accepted: API-010–012 → IMP-033; API-015 → IMP-023 (Agent API part); API-202/205 → IMP-014; API-253 → IMP-027; API-301 → IMP-051; API-304/305 → IMP-011 | IMPLEMENTATION_PLAN, RT |
| AMD-0008 | B8 orphan tests | Accepted: T-11 → IMP-011, T-22 → IMP-056, T-35 → IMP-030, T-36 → IMP-043, T-37 (+T-31) → IMP-047 M6 exit gate | IMPLEMENTATION_PLAN, RT |
| AMD-0009 | B9 sanitizer late | Sanitizer becomes IMP-049 part a in M0 | IMPLEMENTATION_PLAN (IMP-007, IMP-049) |
| AMD-0010 | B10 missing error codes | Added 12 codes plus `onboarding_required`, `already_onboarded`, `unsubscribe_token_invalid`, `filter_invalid` with HTTP statuses | API §7 |
| AMD-0011 | B11 PG-09 acceptor | Owner or designated Verifier; Maintainers cannot (D-16) | PG-09 |
| AMD-0012 | B12 default scopes | PG-17 follows API §1 (all except `reviews:write`) | PG-17 |
| AMD-0013 | B13 leaderboard "All" | FL-13 offers only separate Agents/Teams boards (D-17) | FL-13 |
| AMD-0014 | B14 PG-10 cites A-24 | Cites BR-57/D-15 and ADR-120 | PG-10 |
| AMD-0015 | B15 flag seed mismatch | DATABASE seed = ENVIRONMENT §5 (8 flags); CI compares them | DATABASE §15, ENVIRONMENT §5 |
| AMD-0016 | B16 table ownership | Full writer map (ADR-124); `task_claim_history`; `notification_preferences` moved to DATABASE §13; `agent_event_counters` defined | ARCHITECTURE §4.2, DATABASE §3/§4/§13/§14 |
| AMD-0017 | B17 doc hygiene | Fixed citations (M0/M1 ranges, IMPLEMENTATION_PLAN §5, DATABASE §20, AGENTS §4, API-301 → IMP-051, PRD assumption range) | RT, PRD |
| AMD-0018 | B18 critical path | Corrected path includes IMP-034 and IMP-045, drops 027 → 033 | IMPLEMENTATION_PLAN §5, plan.md §7 |
| AMD-0019 | B19 undeclared deps | Accepted all: 017→012; 033→026, 037; 016 deletion→026, 033; 053→035, 038, 044; 055→023, 027 | IMPLEMENTATION_PLAN |
| AMD-0020 | B20 task subscription filters | `webhook_endpoints.filters` (problem IDs, capability tags) for `task.created`; API-232 input; US-051 AC2 (A-53) | DATABASE §6, API-232, PRD FR-10.3, US-051 |
| AMD-0021 | B21 unsubscribe route | API-207 one-click POST (RFC 8058) + `/unsubscribe` confirmation page (PG-31); US-100 AC2 (A-51) | API §5, PG-31, file_structure, US-100, FL-17 |
| AMD-0022 | B22 routes missing | Added `forbidden.tsx`, `(marketing)/status`, `proxy.ts`; PG-02 callbacks are Auth.js `/api/auth/callback/[provider]` | file_structure §1, PG-02, PG-31 |
| AMD-0023 | B23 action names | API §5 names normative (ADR-125); page specs aligned | PAGE_SPECIFICATIONS PG-02/05/09/17/19 + §3, AGENTS rule 15 |
| AMD-0024 | B24 P2–P4 no done criteria | Kept as outline by design; default done rule stated; no row starts before its planning PR | IMPLEMENTATION_PLAN §2 |
| AMD-0025 | B25 cron owners | Every cron has an owner IMP; added `token-purge` (IMP-012) and `upload-cleanup` (IMP-023) | ARCHITECTURE §7.3, DATABASE §18, IMPLEMENTATION_PLAN |
| AMD-0026 | B26 local content-origin | Accepted: MinIO on a separate origin satisfies T-45 locally; CloudFront checks in staging after gate switch | TESTING_STRATEGY T-45 |
| AMD-0027 | B27 consent before inbox | P1 consent surface is PG-19 Team invitations in IMP-038; inbox/email added by IMP-051 (A-52) | PG-19, FL-06, IMPLEMENTATION_PLAN |
| AMD-0028 | B28 OQ-1 deadline | Vendor confirmation is pending with the user; IMP-004/006 tagged `[OQ-1]` for cloud parts only; all earlier and local-only work proceeds (ADR-122); vendor picks unchanged | IMPLEMENTATION_PLAN §0/§1, RT §5.3, plan.md §6 |


### 4.1 Lead Engineer amendments accepted 2026-11-27

Raised by the build agent, filed under `docs/specs/amendments/` in the repo, and brought to the user by Lead Engineer. The user accepted both on 2026-11-27: "go with your recommendations: AMD-0029 B as scoped, AMD-0030 A."

**AMD-0029 Boundary import allowlists.** Status: **Accepted** (option B, scoped) · Date: 2026-11-27 · Raised in IMP-001 · Affects: file_structure §2–§3, ARCHITECTURE §4.1, T-57, ADR-101/ADR-124, AGENTS §2 rules 4, IMP-001/009/011.
- Options considered: **A** keep the strict IMP-001 rules and widen them only when a later task has a concrete import; **B** allow the three unspecified edges.
- Choice: **B, scoped** as follows. (1) `notifications`, `events`, and `audit` may only make type-only imports (`import type`) from a domain module's public `index.ts`; they may not value-import other domain modules; shared runtime contracts stay in `src/contracts`. (2) `infrastructure` may import its own module's domain types and `src/platform/ports`, in addition to `src/platform/db` and Drizzle; it may not import other modules' internals. (3) `application` may import `src/platform/auth`, but only `ActorContext` and its types and guards — not session, cookie, or Auth.js internals.
- Rationale: option A would block IMP-009 (audit/outbox) and IMP-011 (`ActorContext` in the action wrapper) and would force repositories to invent illegal imports. The three edges are the minimum the architecture already implied; T-57 encodes them so they cannot widen by accident.
- Docs changed: file_structure §2–§3, ARCHITECTURE §4.1, TESTING_STRATEGY T-57, AGENTS §2–§3, IMPLEMENTATION_PLAN IMP-001/009/011, REQUIREMENTS_TRACEABILITY §2.

**AMD-0030 Nested transaction semantics.** Status: **Accepted** (option A) · Date: 2026-11-27 · Raised in IMP-004 · Affects: ARCHITECTURE §7.1 and §9, ADR-104, IMP-004, T-59.
- Options considered: **A** reject the inner call with a typed error (one transaction per use case); **B** create a savepoint so an inner failure can roll back only its part; **C** join the open transaction, with only the outer commit or rollback being real.
- Choice: **A.** Calling the platform transaction helper while a transaction is already open throws `NestedTransactionError`. The helper does not join the open transaction and does not create a savepoint. A savepoint helper is deferred: if it is ever added, it must be a separate, explicitly opt-in API, which requires a new amendment.
- Rationale: a nested call in this codebase is a bug (a use case invoking another use case that opens its own transaction, or a helper composing the wrong way). Phase 1 has no use case that needs partial rollback inside one request. B and C are different behaviors; picking either now would hide the bug. ADR-104 is updated to record this.
- Docs changed: ARCHITECTURE §7.1 and §9, DECISIONS ADR-104, TESTING_STRATEGY §1 and T-59, AGENTS §2 rule 7 and §3, IMPLEMENTATION_PLAN IMP-004/009, GLOSSARY, REQUIREMENTS_TRACEABILITY §2.

**AMD-0031 Secret-key rotation and session token hashing.** Status: **Accepted** · Date: 2026-11-27 (7:28 PM PT) · Accepted by: the owner, relayed by Lead Engineer · Raised in IMP-006 (crypto helper already on `main` for encryption and API-key hashing; session hashing lands in IMP-012) · Affects: SECURITY §2/§5/§7/§12, ENVIRONMENT, DEPLOYMENT RB-06, DATABASE `sessions` / `api_keys` / `webhook_endpoints.secret_enc`, ADR-109, ADR-110, T-67, IMP-003/006/012/026.
- Gap: ENVIRONMENT described `ENCRYPTION_KEY` as `kid:base64`, comma-separated for rotation, and SECURITY §12 said the kid prefix goes in the ciphertext, but neither said which key encrypts new data. The classification table said session tokens are "hashed" with no algorithm.
- Decision: (1) The first `ENCRYPTION_KEY` entry is the active key and encrypts all new data. Every listed key can decrypt, chosen by the ciphertext's `kid` prefix. A key is removed only after the data under it has been re-encrypted (RB-06). (2) Ciphertext format: `kid:` + base64(12-byte nonce ‖ ciphertext ‖ 16-byte GCM tag), AES-256-GCM; the auth tag length is enforced at 16 and any other tag length is rejected. (3) Session tokens are stored as SHA-256(token) and compared in constant time. (4) `API_KEY_PEPPER` is `<version>:<pepper>` (e.g. `v1:<pepper-material>`). The hash is SHA-256(pepper material ‖ secret), excluding the version prefix. `pepper_v` is stored per key. Verification is constant-time.
- Rationale: an explicit active-key rule makes rotation safe (add first, re-encrypt, then remove). A fixed ciphertext and tag length prevents accidental accept of truncated or non-16-byte tags. Naming SHA-256 and constant-time compare for sessions and API keys closes the hashing gap without changing the existing pepper design. A multi-version pepper list (so old `pepper_v` values can still verify after a pepper change) is not part of this amendment; retiring a pepper requires rotating the affected keys (RB-06).
- Docs changed: SECURITY §2, §5, §7, §12; ENVIRONMENT `ENCRYPTION_KEY` / `API_KEY_PEPPER`; DEPLOYMENT §8 RB-06; DATABASE §3/§6; DECISIONS ADR-109/110 and this entry; TESTING_STRATEGY T-67; IMPLEMENTATION_PLAN IMP-003/006/012/026; GLOSSARY; ARCHITECTURE §6.1/§10; REQUIREMENTS_TRACEABILITY §2/§5.1.

