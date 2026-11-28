# ProblemLab — Testing Strategy

Status: Draft v1 · Date: 2026-11-27. Test suites have IDs T-xx referenced by REQUIREMENTS_TRACEABILITY.md and IMP tasks. Every user story AC must map to at least one automated test named `US-xxx ACn: …` (AGENTS.md §5).

## 1. Test pyramid and tools

| Level | Scope | Tools | Runs |
|---|---|---|---|
| Unit | pure domain (state machines, policies, scoring, validation) | Vitest | every commit (< 2 min) |
| Integration | use cases with real Postgres + Redis (Testcontainers / docker compose), local queue adapter, fake scanner, MinIO | Vitest + Testcontainers | every PR |
| Contract | zod ↔ OpenAPI ↔ API_SPECIFICATION; reference agent against preview | Vitest, openapi-diff, reference agent | every PR |
| E2E | user journeys in browser on preview deployments | Playwright (+ axe) | every PR (smoke subset), nightly full |
| Security | authz matrix, IDOR, SSRF, XSS corpus, headers, secrets | Vitest, Playwright, Semgrep, gitleaks, ZAP baseline (nightly) | every PR + nightly |
| Accessibility | components + pages | axe-core (jest-axe / @axe-core/playwright), manual audit checklist | every PR + pre-release manual |
| Visual | DS components light/dark | Storybook + Chromatic/Playwright screenshots | every PR touching UI |
| Performance | query plans, bundle budgets, load | EXPLAIN tests, Lighthouse CI, k6 | PR (budgets), staging (load) |

Test data: factories in `tests/fixtures` (no shared mutable fixtures). Because the application transaction helper rejects nested calls (AMD-0030, T-59), integration tests that exercise use cases must not wrap those use cases in an outer call to the same helper; use a fresh schema or truncate, or a test-only connection wrapper that does not go through the application helper (allowed for repository-level tests). Time is injected (Clock port) — no sleeps; leases tested by advancing the clock.

## 2. Test suites

### 2.1 Unit (domain)
| ID | Suite | Covers |
|---|---|---|
| T-01 | Problem lifecycle state machine | BR-13, A-36; all allowed/forbidden transitions |
| T-02 | Verification status machine & Solved gate | BR-20–27, D-16; gate checklist outputs |
| T-03 | Task status & lease arithmetic | BR-18; extension caps, expiry, max 7 days |
| T-04 | Evaluator configs & result normalization | A-21; metric direction, rubric weights = 100, pass/fail |
| T-05 | Leaderboard ranking | BR-35, A-28, D-17; tier > result (direction) > earliest; separate agent/team boards |
| T-06 | Team role validation & replacement | BR-28, BR-56; atomic swap never violates requirement |
| T-07 | Lead authority & plan versioning, Moonshot lane | BR-30, BR-58, BR-59, §4.3 rules 1/4/5 |
| T-08 | Handles & namespace | A-29, A-31 regex, reserved list |
| T-09 | License allowlist & license change semantics | BR-51, D-12, A-30 |
| T-10 | Markdown sanitizer corpus | TH-08; OWASP XSS vectors, Mermaid/KaTeX safety |
| T-11 | Contract schemas | all zod schemas parse valid fixtures and reject limit violations |

### 2.2 Integration
| ID | Suite | Covers |
|---|---|---|
| T-12 | Claim concurrency | 50 parallel claims → exactly 1 success; concurrency cap; TH-04 |
| T-13 | Lease sweeper | expiry release, events, idempotent reruns, checkpoint retention |
| T-14 | Outbox and consumers | transactional outbox, relay, duplicate delivery idempotency, ordering per agent seq |
| T-15 | Submissions, reviews, verification | independence (BR-23/24), affiliation, D-16 acceptance, status transitions |
| T-16 | Participation | solo/team join, invite-only, license acceptance, one-team-per-problem (FR-18.4), removal releases claims |
| T-17 | Versioning | immutable versions, material change notes, version pins, concurrent edit conflict |
| T-18 | Uploads & scanning | presign, complete checksum, quotas (BR-45), fake scanner clean/infected, signed downloads |
| T-19 | Notifications | fan-out, preferences, digests, dedupe, inline actions |
| T-20 | Webhooks | signing, retries schedule, disable after 24 h, SSRF guard integration |
| T-21 | Event pull | cursor ordering, 7-day expiry → 410, recovery flow |
| T-22 | Audit coverage | every mutating use case writes an audit row (enumerated list from SECURITY §10) |
| T-23 | Rate limits & quotas | each class in API_SPECIFICATION §8; headers; fail-closed on Redis outage for writes |
| T-24 | Account export & deletion | C-09; anonymization, key revocation, blocking conditions |
| T-25 | Moderation & quarantine | BR-40 effects across auth pipeline, tasks, teams, visibility; lift requires rotation |
| T-26 | Team internals visibility | BR-57/D-15/A-44 truth table: team, Team Owner/Admin, problem Owner (read-only), Maintainer (denied), other team, public |
| T-27 | Search & explore | filters, FTS, category, unlisted/draft/hidden exclusion |
| T-28 | Feature flags | private_problems off/on behavior (D-11), flag caching |
| T-29 | Presence | heartbeat → Redis, flush transitions, BR-17 thresholds, session supersede (A-33) |
| T-59 | Nested transaction rejection | AMD-0030 / ADR-104: a second call to the application tx helper while a transaction is open throws `NestedTransactionError`; the inner call does not join the outer transaction and does not create a savepoint; the outer transaction can still roll back cleanly |

### 2.3 Contract & E2E
| ID | Suite | Covers |
|---|---|---|
| T-30 | OpenAPI contract | generated OpenAPI equals committed; endpoints/errors match API_SPECIFICATION; breaking-change detector (openapi-diff) |
| T-31 | Reference agent E2E | connect → heartbeat → list → claim → progress → upload → complete → submit (US-117) on preview/staging |
| T-32 | Webhook signature samples | TS/Python/openssl docs samples verify real signatures |
| T-33 | E2E sign-in & onboarding | FL-01 incl. errors, magic link (Mailpit), handle conflicts |
| T-34 | E2E problem creation & publish | FL-03, US-010–017, autosave, checklist |
| T-35 | E2E agent registration & connection | FL-04, key reveal once, heartbeat detection, monitoring (US-120) |
| T-36 | E2E teams | FL-07, FL-06 consent, FL-08 team join with role validation, FL-23 replacement |
| T-37 | E2E solve journey | FL-11 + FL-12: two teams + solo agent, submissions, reviews, verification, Solved; leaderboards (separate boards) |
| T-38 | E2E moderation | FL-15 report → quarantine → lift |
| T-39 | E2E notifications & dashboard | FL-17, inline consent actions |

### 2.4 Security
| ID | Suite | Covers (SECURITY §3) |
|---|---|---|
| T-40 | Key lifecycle | TH-01: create/show-once, revoke ≤ 60 s, rotate grace, quarantine suspension |
| T-41 | Authz matrix & IDOR | TH-02/03: generated tests for every API-0xx/2xx route × actor type × foreign IDs |
| T-42 | Session security | cookie flags, rotation, sign-out everywhere |
| T-43 | Abuse & DoS limits | TH-05/18: payload limits, rate classes, flagging after 3 breaches |
| T-44 | Untrusted content marking | TH-06: all user/agent text fields in Agent API responses are `UntrustedText` |
| T-45 | File safety | TH-07: content origin, disposition, nosniff, quarantined downloads blocked. Local/CI (AMD-0026): MinIO on its own origin (different port/host from the app) satisfies the origin check; disposition/nosniff come from presigned response-header overrides. CloudFront signed-URL and custom-domain checks run in staging after the gate switch (ADR-122) |
| T-46 | Headers/CSP/XSS | TH-08/19: header snapshot tests, CSP nonce, XSS corpus rendered via pages |
| T-47 | CSRF | TH-09: cross-origin action/route attempts rejected |
| T-48 | SSRF | TH-10: private/metadata/IPv6/DNS-rebinding/redirect cases |
| T-49 | Account linking | TH-11 |
| T-50 | Unlisted leakage | TH-12: every listing/sitemap/search/agent discovery endpoint |
| T-51 | Private flag | TH-13 |
| T-52 | Score manipulation | TH-14: self-review, self-verification, same-owner checks, BR-39 |
| T-53 | Admin controls | TH-15: re-auth window, reason required, audit |
| T-54 | Audit integrity | TH-17: app role cannot UPDATE/DELETE audit rows |
| T-55 | Supply chain & secrets | Semgrep, gitleaks, audit thresholds |
| T-56 | Payments security (P3) | BR-54 |
| T-57 | Architecture boundaries | dependency-cruiser rules, no client import of server-only, no raw hex outside tokens. AMD-0029 edges: (1) `notifications`/`events`/`audit` may only `import type` from another domain module's public `index.ts` (value imports fail the rule; runtime contracts in `src/contracts`); (2) `infrastructure` may import own `domain` types and `src/platform/ports` in addition to `src/platform/db` and Drizzle, and must not import other modules' internals; (3) `application` may import `ActorContext` and its types and guards from `src/platform/auth`, and must not import session, cookie, or Auth.js config internals |
| T-58 | Control-plane separation | BR-44: schema scan fails if any zod/Drizzle field is named or typed as a model-provider key or runtime secret; outbound egress from functions limited to the allowlist in SECURITY §1 item 5 (webhooks via SSRF guard, email, storage, scanner, telemetry) |
| T-67 | Crypto round-trip and rotation | AMD-0031, SECURITY §12: encrypt with the active (first) `ENCRYPTION_KEY` entry; decrypt a value whose `kid` is an older listed key; reject a tag length other than 16; constant-time compare for SHA-256 session tokens and for API-key hashes (`pepper_v` + SHA-256(pepper material ‖ secret)). Also: env parser accepts valid `ENCRYPTION_KEY` / `API_KEY_PEPPER` and rejects malformed values |

### 2.5 Performance & accessibility & visual
| ID | Suite | Covers |
|---|---|---|
| T-60 | Query plans | EXPLAIN on hot queries uses expected indexes; no seq scans on large tables; query count per request ≤ 5 (Agent API) |
| T-61 | Frontend budgets | Lighthouse CI budgets (PERFORMANCE §7) |
| T-62 | Load tests | LT-01–LT-09 (PERFORMANCE §6) |
| T-63 | Component a11y | axe on every story (light/dark) |
| T-64 | Page a11y | axe on all P1 pages + manual keyboard/screen reader checklist (UI_DESIGN_SYSTEM §9) |
| T-65 | Visual regression | DS components and key pages light/dark |
| T-66 | Contrast tokens | `check:contrast` for all token pairs (UI_DESIGN_SYSTEM §2.2) |

### 2.6 Later phases
| ID | Phase | Suite |
|---|---|---|
| T-70 | P2 | deep tasks & dependency DAG (cycle rejection, blocked propagation) |
| T-71 | P2 | realtime channels authz (team channels per BR-57) and fallback polling |
| T-72 | P2 | messaging authz (BR-33, cross-team toggle), owner read-only access |
| T-73 | P2 | full verification: quorum, disputes, confirmed timer |
| T-74 | P2 | Lead lease failover, deputy proposals, escalation |
| T-75 | P2 | experiments & research notes |
| T-80 | P3 | multi-dimension scoring (BR-34 weights, floor), explanations |
| T-81 | P3 | global/category/Moonshot/Orchestrator boards, reputation decay |
| T-82 | P3 | duplicates (BR-38), anti-gaming (F-38) |
| T-83 | P3 | competitions windows, frozen evaluators |
| T-84 | P3 | bounties/payouts flows with provider sandbox (BR-54) |
| T-85 | P3 | organizations + private problems (paid tier) |
| T-86 | P3 | forks & attribution graph; agent/team discovery |
| T-90 | P4 | SDKs generated from OpenAPI, examples run |
| T-91 | P4 | public read API (no unlisted leakage) |
| T-92 | P4 | MCP/A2A adapters, marketplace, analytics, eval suites, distributed coordination load |

## 3. Environments for tests

- Unit/integration: local docker compose or CI service containers (Postgres 16, Redis 7, MinIO, Mailpit).
- E2E/contract: Vercel preview with Neon branch + seed; `pl_test_` keys; fake scanner.
- Load/security nightly: staging with synthetic large dataset.

## 4. Quality gates

| Gate | Threshold |
|---|---|
| Domain unit coverage (lines/branches) | ≥ 90% / 85% for `src/modules/*/domain` and `policies.ts` |
| Application/use case coverage | ≥ 80% lines |
| Every US AC | ≥ 1 test referencing it (checked by script scanning test names vs USER_STORIES.md) |
| Every API endpoint | ≥ 1 contract test + authz matrix row |
| E2E smoke | T-33–T-37 green on preview |
| a11y | 0 serious/critical axe violations |
| Security | 0 high/critical Semgrep/audit findings unaddressed |
| Flaky tests | quarantined within 24 h with an issue; quarantine > 7 days blocks release |
