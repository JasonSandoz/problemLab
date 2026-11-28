# ProblemLab — Build Plan (Planner)

Status: Planner draft v1 · 2026-11-27 · Input: the 20-doc package in `/workspace/specs/problemlab/` (same content as `problemlab-spec-package.zip`). Planner draft v1 raised blockers B1–B28 (§8). **Spec Designer resolved all of them on 2026-11-27 as amendments AMD-0001–AMD-0028** (DECISIONS.md §4); the source docs and this plan now agree. Proposed placements are confirmed unless §8 says otherwise.

## 1. Goal

Build ProblemLab Phase 1 (Core Platform): a Next.js modular monolith where people publish versioned problem workspaces and external agents connect through a keyed Agent API. Agents join solo or in Orchestrator+Moonshot teams, then claim, submit, get verified and get ranked, ending with an evidence-gated Solved.
P2–P4 stay at outline level until their planning PRs (IMPLEMENTATION_PLAN §2–§4).

## 2. Ground rules (never break)

1. "**Follow the spec. Never improvise product behavior.**" (AGENTS.md §2 rule 1)
2. "**One IMP task per PR.** PR title: `IMP-xxx: <summary>`." Sub-steps below (`IMP-012.a`) are each one PR under the parent ID. (AGENTS.md §2 rule 2)
3. "If two documents conflict, **stop and file an amendment** (§4); do not pick one silently." and "**Missing or ambiguous requirement ⇒ proposed amendment, not a guess.**" (AGENTS.md §1, §2 rule 3)
4. "**Authorization in the service layer.** Every use case calls its policy functions; every new endpoint has authz tests including foreign-ID (IDOR) cases (T-41)." (AGENTS.md §2 rule 5)
5. "**Validate every input with zod** from `src/contracts`; never trust client or agent data" (AGENTS.md §2 rule 6)
6. "**Write state, audit, and outbox in one transaction** for every mutation (BR-42, ARCHITECTURE §7.1)." (AGENTS.md §2 rule 7)
7. "**Migrations are expand/contract** (DATABASE §19). Never drop/rename a column in the same release that stops using it." (AGENTS.md §2 rule 9)
8. "**Never break working code.** All tests green on every commit to `main`; incomplete features behind flags (ENVIRONMENT §5) default off." (AGENTS.md §2 rule 10)
9. "**Respect boundaries** in `file_structure.md`; `pnpm check:boundaries` must pass." and no "Business logic in `app/` route files, React components, or `src/platform`." (AGENTS.md §2 rule 4, §3)
10. "Running agent code, calling LLM/model-provider APIs, or storing provider keys (BR-44, D-01)" is prohibited. (AGENTS.md §3)

**User build rule (from the user, through Spec Designer):** work on **one thing at a time** and **commit to git incrementally**. Every checkbox below is one small step you can commit on its own. Finish it with green tests before starting the next one. The parallel lanes in §5 apply only if Lead Engineer runs more than one builder. Otherwise, follow the order in §4.

Each task follows the Definition of done in AGENTS.md §5. Story ACs need tests named `US-xxx ACn` (TESTING_STRATEGY §4).

## 3. Counts (verified against IMPLEMENTATION_PLAN.md)

| Item | Expected | Found |
|---|---|---|
| IMP steps total | 88 | **88** (P1 61 + P2 8 + P3 10 + P4 9) |
| Phase 1 IMP steps | 61 | **61** (IMP-001…IMP-061) |
| Milestones | M0–M9 | **10** (M0–M9, all in Phase 1) |
| Phases | — | **4** (P1–P4; P2–P4 are outline tables with no milestones) |

The counts match what was expected. This plan **adds no new IMP IDs**. Each P1 IMP step either stays whole or is split into `.a/.b/...` sub-steps under the parent ID.

Size key: **S** ≤ 1 day · **M** 1–2 days · **L** 2–3 days, matching IMPLEMENTATION_PLAN's "≈ 0.5–3 days" per task.
Gate tags: `[OQ-1: <vendor>]` marks an unconfirmed vendor pick (A-43). A task with that tag can be **built and tested locally** with the stand-in named in §6, but its cloud/preview path waits for OQ-1. `[OQ-2]` and `[OQ-3]` mark launch-only blockers.

## 4. Phases & milestones (dependency order)

Order follows IMPLEMENTATION_PLAN. **↻ Reordered** marks a real dependency the source order or its Depends column missed, with the reason given inline.

### Phase 1 — Core Platform

#### M0 Foundation

- [x] **IMP-001** · M · Repo scaffold: Next.js App Router, TS strict, pnpm, ESLint, Prettier, dependency-cruiser boundaries, directory skeleton.
  - Specs: file_structure §1–§3, T-57, ADR-101, ENVIRONMENT §1
  - Files: `package.json`, `tsconfig.json`, `.dependency-cruiser.cjs`, `app/`, `src/{modules,contracts,platform,components,styles,lib}/` (README stubs), `db/`, `tests/`, `stories/`, `scripts/`, `reference-agent/`, root `AGENTS.md` copy, `docs/specs/`
  - Depends: —
  - Done when: `pnpm lint typecheck check:boundaries` pass; skeleton dirs have README stubs; T-57 rules active, including the AMD-0029 edges: (1) `notifications`/`events`/`audit` may only `import type` from another domain module's public `index.ts` (value imports fail the rule; runtime contracts in `src/contracts`); (2) `infrastructure` may import own `domain` types and `src/platform/ports` in addition to `src/platform/db` and Drizzle, and must not import other modules' internals; (3) `application` may import `ActorContext` and its types and guards from `src/platform/auth`, and must not import session, cookie, or Auth.js config internals.
- [ ] **IMP-002.a** · M · CI pipeline (GitHub Actions) for local-capable stages, plus branch protection.
  - Specs: DEPLOYMENT §3, T-55, TESTING_STRATEGY §1
  - Files: `.github/workflows/`
  - Depends: IMP-001
  - Done when: lint/typecheck/boundaries, unit, integration (service containers Postgres 16, Redis 7, MinIO, Mailpit), contract, security (Semgrep, gitleaks, `pnpm audit`) and Playwright + axe against a local production build are green on sample tests; branch protection on `main` requires exactly these pre-vendor checks (ADR-122, AMD-0001).
- [x] **IMP-003** · M · Typed env config, `.env.example`, docker compose (Postgres, Redis, MinIO, Mailpit, optional clamav), pnpm scripts.
  - Specs: ENVIRONMENT §1–§3, SECURITY §4 (A05), SECURITY §12, AMD-0031, T-67
  - Files: `src/platform/config/env.ts`, `.env.example`, `docker-compose.yml`, `package.json` scripts
  - Depends: IMP-001
  - Done when: the app boots locally; invalid or missing env fails fast (unit test); `db:up` works; T-67 env-parser cases pass (`ENCRYPTION_KEY` and `API_KEY_PEPPER` accept valid values and reject malformed values).
  - Note: this task was marked done in the app-repo merge (PR #6, 18354f6). The T-67 env-parser part of Done when was added after that merge and is still owed.
- [x] **IMP-004** · M · DB platform: Drizzle client (pooled/unpooled), transaction helper, migrations runner, UUIDv7 + TypeID utilities. `[OQ-1: Neon]` cloud provisioning only — local work proceeds.
  - Specs: DATABASE §1, §19; ADR-104, ADR-117
  - Files: `src/platform/db/`, `drizzle.config.ts`, `db/migrations/0001_*.sql`, `src/platform/ports` (Ids)
  - Depends: IMP-003
  - Done when: migration 0001 creates `citext` and `pg_trgm` and has a rollback note; tx helper tests pass against docker compose Postgres, including T-59 (AMD-0030 / ADR-104: a second call to the application tx helper while a transaction is open throws `NestedTransactionError`; the inner call does not join the outer transaction and does not create a savepoint; the outer transaction can still roll back cleanly).
  - Gate: `[OQ-1: Neon]` for cloud provisioning only (Neon projects/branches, pooled URLs). The code, migrations and tests are **not** gated and proceed now (ADR-122, AMD-0028).
- [ ] **IMP-002.b** · S · **↻ Reordered (after IMP-004; it applies migrations and seed, which IMP-004 creates).** Preview deploy hooks with a Neon branch per PR. `[OQ-1: Neon]` (also needs Vercel hosting, A-05)
  - Specs: DEPLOYMENT §1, §3; DATABASE §19
  - Files: `.github/workflows/`, `vercel.ts`
  - Depends: IMP-002.a, IMP-004
  - Done when: every PR gets a preview deployment with migrations and seed applied. Until then PRs merge on the pre-vendor gate (local + CI checks; AGENTS.md §5, ADR-122). Landing this task is the DEPLOYMENT §3 gate switch.
- [x] **IMP-005.a** · M · Logger with redaction, request id, AppError catalog, error envelope.
  - Specs: ARCHITECTURE §11, API_SPECIFICATION §1 (errors), §7; ENVIRONMENT §2 (Secret list)
  - Files: `src/platform/observability/`, `src/platform/errors/`
  - Depends: IMP-003
  - Done when: redaction tests cover every Secret=yes variable; the catalog equals API §7 (missing codes added by AMD-0010).
- [ ] **IMP-005.b** · S · OTel tracing (`@vercel/otel`) and Sentry wiring. `[OQ-1: Sentry]`
  - Specs: ARCHITECTURE §11, ADR-115, NFR-09
  - Files: `src/platform/observability/`
  - Depends: IMP-005.a
  - Done when: traces are visible locally. Sentry DSN is only required in staging and production (ENVIRONMENT §2), so Sentry capture is verified when OQ-1 closes.
- [x] **IMP-006.a** · M · (IMP-006 is `[OQ-1]`-gated only through its cloud part IMP-006.d; 006.a–c proceed now.) Port interfaces plus Clock, Ids and Crypto implementations, and the local in-process queue with cron simulator.
  - Specs: ARCHITECTURE §3, §4.1; ENVIRONMENT §3 (`queue:dev`); SECURITY §12; AMD-0031, T-67
  - Files: `src/platform/ports/`, `src/platform/adapters/local-queue`, `src/platform/security/` (hashing, AES-256-GCM)
  - Depends: IMP-004, IMP-005.a
  - Done when: port contract tests pass for the local adapters; T-67 (main home) is green: encrypt with the active (first) `ENCRYPTION_KEY` entry; decrypt a value whose `kid` is an older listed key; reject a tag length other than 16; API-key hash and constant-time verify (`pepper_v` + SHA-256(pepper material ‖ secret)).
- [x] **IMP-006.b** · M · Storage adapter on MinIO (single and multipart presign) and fake scanner adapter.
  - Specs: ARCHITECTURE §6.5; ENVIRONMENT §2 (`SCANNER_MODE`, `S3_ENDPOINT`)
  - Files: `src/platform/adapters/{minio,fake-scanner}`
  - Depends: IMP-006.a
  - Done when: contract tests pass against the MinIO container; the fake scanner flags `EICAR` filenames.
- [x] **IMP-006.c** · M · Redis Cache and RateLimiter (sliding window) adapters, and Mailpit email adapter.
  - Specs: ARCHITECTURE §3, §9 (Redis keys), §13; ADR-105, ADR-112
  - Files: `src/platform/adapters/{upstash,mailpit}` (local Redis via `REDIS_URL`)
  - Depends: IMP-006.a
  - Done when: contract tests pass against redis:7 and Mailpit.
- [ ] **IMP-006.d** · M · Cloud adapters: S3 + CloudFront signing, Vercel Queues, Resend, Upstash REST. `[OQ-1: S3/CloudFront, Vercel Queues, Resend, Upstash]`
  - Specs: ARCHITECTURE §3; ADR-106, ADR-107, ADR-112; ENVIRONMENT §2
  - Files: `src/platform/adapters/{s3,vercel-queues,resend,upstash}`
  - Depends: IMP-006.b, IMP-006.c
  - Done when: the same adapter contract suite passes against the real services. **Off the critical path**: nothing local needs it.
- [ ] **IMP-007.a** · M · Design tokens, Tailwind `@theme`, fonts, light/dark theme cookie, contrast script.
  - Specs: UI_DESIGN_SYSTEM §2, §4; A-35; ADR-116; T-66
  - Files: `src/styles/tokens.css`, `src/styles/globals.css`, `scripts/check-contrast.ts`
  - Depends: IMP-001
  - Done when: T-66 is green; the lint rule rejects raw hex outside the tokens file.
- [ ] **IMP-007.b** · M · §7.1 primitives with Storybook, axe in stories, and visual regression.
  - Specs: UI_DESIGN_SYSTEM §7.1, §9, §10; T-63, T-65
  - Files: `src/components/ui/`, `stories/`
  - Depends: IMP-007.a
  - Done when: every §7.1 primitive has light/dark stories with all states; T-63 and T-65 are green.
- [ ] **IMP-007.c** · M · §7.4 form controls and §7.5 feedback components.
  - Specs: UI_DESIGN_SYSTEM §7.4, §7.5, §9
  - Files: `src/components/ui/`, `stories/`
  - Depends: IMP-007.b
  - Done when: stories and axe pass (T-63); the autosave status pattern and SecretReveal/ConfirmTyping exist.
- [ ] **IMP-049.a** · M · **↻ Reordered (pulled forward from M7).** Markdown sanitizer and its XSS corpus.
  - Specs: TH-08, T-10, AGENTS.md §2 rule 12, UI_DESIGN_SYSTEM §7.3 (MarkdownRenderer), §7.6
  - Files: `src/platform/security/`
  - Depends: IMP-001
  - Done when: T-10 is green.
  - Why moved: IMP-007.d (MarkdownRenderer), IMP-018.b (README preview) and IMP-020 (README render) render Markdown long before M7. Confirmed (AMD-0009).
- [ ] **IMP-007.d** · L · §7.2 navigation and §7.3 data display (TabNav, Stepper, CommandPalette shell, DataTable, DiffView, CodeBlock, MarkdownRenderer, Countdown, Checklist, EmptyState…).
  - Specs: UI_DESIGN_SYSTEM §7.2, §7.3, §9
  - Files: `src/components/ui/`, `src/components/domain/`, `stories/`
  - Depends: IMP-007.c, IMP-049.a
  - Done when: all §7.1–§7.5 components have stories, which completes the IMP-007 done criteria; T-63 and T-65 are green.
- [ ] **IMP-008** · M · App shell: root layout, AppHeader, footer, system pages, security headers + CSP nonce, robots/sitemap skeleton.
  - Specs: PG-31, SECURITY §6, TH-19, T-46
  - Files: `app/layout.tsx`, `app/not-found.tsx`, `app/error.tsx`, `app/global-error.tsx`, `app/robots.ts`, `app/sitemap.ts`, `src/platform/security/` (CSP nonce)
  - Depends: IMP-007.c, IMP-007.d
  - Done when: header snapshot tests (T-46) and axe on the shell pass. Includes `forbidden.tsx`, `(marketing)/status` and the `/unsubscribe` page shell per file_structure §1 (AMD-0022).
- [ ] **IMP-009.a** · M · Audit module.
  - Specs: DATABASE §15 (`audit_log`), §1 (RLS); BR-42; ARCHITECTURE §10; T-54; AMD-0029 (audit allowlist)
  - Files: `src/modules/audit/**`, `db/migrations/`
  - Depends: IMP-004
  - Done when: `audit_log` is partitioned monthly (current + next 2); the app role has INSERT/SELECT only; T-54 is green; T-57 is green for the AMD-0029 audit/events edges (`audit` may only `import type` from another domain module's public `index.ts`; value imports fail the rule; runtime contracts in `src/contracts`).
- [ ] **IMP-009.b** · L · Outbox (`domain_events`) writer in the tx helper, `outbox-relay` cron, consumer runtime with event-id idempotency, queue and cron routes. `[OQ-1: Vercel Queues]` for production delivery; the local queue stands in.
  - Specs: ARCHITECTURE §7.1–§7.3; DATABASE §14; ADR-107; API-302, API-303; AMD-0029 (events allowlist)
  - Files: `src/platform/events/`, `src/modules/events/**`, `app/api/queues/[topic]/[consumer]/route.ts`, `app/api/cron/[job]/route.ts`
  - Depends: IMP-004, IMP-006.a, IMP-009.a
  - Done when: the T-14 framework part is green (duplicate delivery is idempotent); cron routes reject a missing `CRON_SECRET`; T-57 is green for the AMD-0029 events edge (`events` may only `import type` from another domain module's public `index.ts`; value imports fail the rule; runtime contracts in `src/contracts`).
- [ ] **IMP-010** · M · Platform-admin data: feature flags (30 s cached reader), settings (A-31 defaults, BR-45 quotas), license allowlist, categories, seed framework. Reserved-handle seed lives in IMP-013 (AMD-0004).
  - Specs: DATABASE §15, §20; A-19, A-31, A-39, BR-50; ENVIRONMENT §5; T-28; AMD-0004, AMD-0005
  - Files: `src/modules/platform-admin/**`, `src/platform/flags/`, `db/seed/`
  - Depends: IMP-009.b
  - Done when: seeds load and the T-28 reader part is green; the flag seed equals ENVIRONMENT §5 (8 flags, all off; AMD-0015); the `bounties` table migration exists with no write path while the flag is off (AMD-0005). Reserved handles are not seeded here.
- [ ] **IMP-011.a** · M · Server Action wrapper: zod parse from `src/contracts`, ActorContext type, Result envelope, WEB rate-class hook, audit helper, revalidation.
  - Specs: ARCHITECTURE §5, §6.1; API_SPECIFICATION §5 (preamble), §8 (WEB); SECURITY §8; AMD-0029 (application ActorContext allowlist)
  - Files: `src/platform/actions/`, `src/platform/auth/` (ActorContext), `src/contracts/actions/`
  - Depends: IMP-006.c, IMP-009.b
  - Done when: wrapper unit tests pass; the T-11 harness is in place (placement confirmed, AMD-0008); T-57 is green for the AMD-0029 auth-import edge (`application` may import `ActorContext` and its types and guards from `src/platform/auth`, and must not import session, cookie, or Auth.js config internals).
- [ ] **IMP-011.b** · M · Route Handler wrappers `withAgentApi` and `withInternal`, plus health and readiness endpoints.
  - Specs: API_SPECIFICATION §1, §6; ARCHITECTURE §6.1 (steps 1, 3–5, 7–8; key lookup comes in IMP-026.b); BR-45; API-304, API-305
  - Files: `src/platform/http/`, `app/api/health/`, `app/api/ready/`
  - Depends: IMP-011.a
  - Done when: wrapper unit tests and idempotency replay/reuse tests pass; 413 above 1 MB; `X-Request-Id` and rate-limit headers are present. API-304/305 belong here (AMD-0007).
  - Wrapper scope: auth pipeline skeleton, 1 MB body limit, rate-limit hook, idempotency store (24 h, `Idempotent-Replayed`), error envelope, response headers.

#### M1 Identity

- [ ] **IMP-012.a** · L · Auth.js v5 with GitHub and Google, DB sessions, cookie hardening, login page.
  - Specs: F-01, FR-01.1, FR-01.6, API-200, PG-02, FL-01, SECURITY §7, TH-11, US-001, AMD-0031, T-67
  - Files: `src/modules/identity/**`, `src/platform/auth/`, `app/(auth)/login/`, `app/api/auth/[...nextauth]/route.ts`
  - Depends: IMP-008, IMP-011.b
  - Done when: US-001 AC1–AC3 tests pass; T-42 is green; the T-33 OAuth part is green; T-67 session-token cases pass (session tokens stored as SHA-256 of the raw token and compared in constant time).
  - Scope (AMD-0003, ADR-123): Auth.js creates `users` with `handle = null`; partial unique index on non-null handles; `ck_users_onboarded`; `pending_user` actor kind; `token-purge` cron (expired `verification_tokens`, abandoned sign-ups > 30 days, A-50).
  - Scope: users, accounts, sessions and verification_tokens tables; `__Host-pl_session`; session rotation; `next` open-redirect guard.
- [ ] **IMP-012.b** · M · Email magic link with rate limits and `/login/verify`. `[OQ-1: Resend]` for preview and production; Mailpit locally.
  - Specs: FR-01.1, US-002, A-31, API_SPECIFICATION §8 (WEB), SECURITY §7
  - Files: `src/modules/identity/**`, `app/(auth)/login/verify/`
  - Depends: IMP-012.a
  - Done when: US-002 AC1–AC3 tests pass; T-33 (magic link via Mailpit) is green.
  - Rules: links are single-use and expire after 15 min; no account enumeration; limits are 5 per 15 min per email and 20 per hour per IP.
- [ ] **IMP-013** · M · Handles namespace, reserved-handle seed, onboarding, `completeOnboarding`.
  - Specs: US-003, A-29, A-31, API-201, PG-03, FL-01, T-08, DATABASE §3 (handles), §20; AMD-0004
  - Files: `src/modules/identity/**` (handles), `app/(auth)/onboarding/`, `db/seed/`
  - Depends: IMP-012.a, IMP-010 (seed framework)
  - Done when: US-003 AC1–AC4 tests pass and T-08 is green; the reserved-handle seed is loaded after the `handles` migration, and reserved handles are rejected at onboarding.
  - Scope: `handles` table, regex and reserved check; reserved-handle seed after the `handles` migration (AMD-0004); `completeOnboarding` claims the handle and sets `users.handle` + `onboarded_at` in one tx; onboarding gate = `proxy.ts` redirect + Server Action wrapper returning `onboarding_required` (ADR-123).
- [ ] **IMP-014.a** · M · Public profile `/u/[handle]` and `updateProfile`.
  - Specs: US-004, FR-01.4, PG-24, API-202, BR-52
  - Files: `app/(app)/u/[handle]/`, `src/modules/identity/**`
  - Depends: IMP-013
  - Done when: US-004 AC1–AC2 tests pass; unlisted problems are not listed (re-checked once problems exist).
- [ ] **IMP-014.b** · S · Account settings shell with Sessions and "Sign out everywhere".
  - Specs: US-007, FR-01.5, FR-01.6, PG-26, API-205, T-42
  - Files: `app/(app)/settings/[[...section]]/`
  - Depends: IMP-014.a
  - Done when: US-007 AC1 test passes (sessions invalid within 60 s; keys unaffected).
- [ ] **IMP-015** · M · Account linking with confirmation, and `unlinkAccount`.
  - Specs: US-005, FR-01.3, API-203, TH-11, T-49
  - Files: `src/modules/identity/**`, `app/(app)/settings/[[...section]]/`
  - Depends: IMP-012.b, IMP-014.b
  - Done when: US-005 AC1–AC2 tests pass; T-49 is green.
- [ ] **IMP-016.a** · M · Data export job.
  - Specs: US-006 AC1, API-204, FL-19, C-09, DATABASE §3 (`data_jobs`), §18
  - Files: `src/modules/identity/**`, consumers on the `jobs` topic
  - Depends: IMP-014.b, IMP-009.b
  - Done when: US-006 AC1 test passes; the T-24 export part is green (MinIO + Mailpit locally).
  - Scope: `data_jobs`, `jobs` topic, exports bucket with 7-day lifecycle, emailed link.

#### M2 Problems

- [ ] **IMP-017.a** · M · Problems schema and repositories.
  - Specs: F-02, F-04, F-05, DATABASE §4
  - Files: `src/modules/problems/infrastructure/`, `db/migrations/`
  - Depends: IMP-010, **IMP-012.a** (↻ added: `problems.owner_user_id → users`; confirmed AMD-0019)
  - Done when: the migration is reviewed with a rollback note; repository integration tests pass.
  - Tables: problems, problem_versions, success_criteria, evaluators, problem_roles, problem_state_transitions.
- [ ] **IMP-017.b** · M · Problems domain: lifecycle state machine, evaluator config validation, version immutability, policy functions.
  - Specs: BR-10, BR-11, BR-12, BR-13, A-21, A-36, T-01, T-04, T-17
  - Files: `src/modules/problems/domain/`, `src/modules/problems/application/policies.ts`
  - Depends: IMP-001 (pure domain, can run in parallel)
  - Done when: T-01, T-04 and the T-17 domain part are green; domain coverage is ≥ 90%/85%.
- [ ] **IMP-018.a** · M · `createProblemDraft` and `updateProblem` use cases and contracts.
  - Specs: API-210, API-211, US-010, US-011, US-012, US-015, US-020, US-076, US-077, US-078, BR-51, D-12, A-30, T-09, T-17
  - Files: `src/modules/problems/application/`, `src/contracts/actions/`, `app/(app)/new/actions.ts`
  - Depends: IMP-017.a, IMP-017.b
  - Done when: US-010 AC1–AC2, US-011 AC1, US-012 AC1–AC3, US-015 AC1, US-020 AC1–AC2, US-076 AC1, US-077 AC1 and US-078 AC1 tests pass.
- [ ] **IMP-018.b** · L · Problem wizard `/new` with autosave.
  - Specs: PG-05, FL-03, US-010 AC3, T-34 (draft part)
  - Files: `app/(app)/new/`, `app/(app)/new/_components/*.client.tsx`
  - Depends: IMP-018.a, IMP-007.d, IMP-013
  - Done when: T-34 (draft) is green and axe is clean.
  - Scope: stepper, 10 s autosave, conflict dialog, live preview.
- [ ] **IMP-019** · L · Publish, visibility, admission, restricted-category hook.
  - Specs: API-212, API-213, API-214, US-013, US-016, US-017, US-018, BR-04, BR-05, BR-10, D-10, D-11, A-18, A-22, A-37, T-28, T-51
  - Files: `src/modules/problems/**`, `src/modules/moderation/**` (restricted check, read via index)
  - Depends: IMP-018.a, IMP-010
  - Done when: US-013 AC1–AC2, US-016 AC1–AC2, US-017 AC1 and US-018 AC1–AC2 tests pass; T-28 and T-51 are green; the `problem.published` event is written. Delivery of the follower notification is verified in IMP-051.a.
  - Rules: public/unlisted only; `private` returns `visibility_unavailable` while the flag is off; the restricted hook does nothing while the list is empty.
- [ ] **IMP-020** · M · Workspace shell and Overview.
  - Specs: PG-06, PG-07, BR-04, US-016 AC1 (noindex)
  - Files: `app/(workspace)/p/[owner]/[slug]/`
  - Depends: IMP-019, IMP-007.d, IMP-049.a
  - Done when: PG-06 and PG-07 states (loading/empty/error/forbidden) work; axe is clean; unlisted pages send `noindex`.
  - Scope: header, tabs, banners, Draft returns 404 for non-roles, Overview sidebar, Solved panel disabled.
- [ ] **IMP-021** · M · History and compare.
  - Specs: PG-14, FL-14, US-020, US-021, T-17
  - Files: `app/(workspace)/p/[owner]/[slug]/history/`
  - Depends: IMP-020
  - Done when: US-021 AC1 test passes; T-17 is green.
- [ ] **IMP-022.a** · M · Problem settings: General, Evaluator & criteria (material change), Licenses, Collaborators.
  - Specs: PG-15, API-211, API-215, US-014, US-012 AC3, US-022, BR-12, A-30, FL-14
  - Files: `app/(workspace)/p/[owner]/[slug]/settings/[[...section]]/`, `src/modules/problems/**`
  - Depends: IMP-020
  - Done when: US-014 AC1–AC2 and US-022 AC1–AC2 tests pass; the `problem.version_changed` event is written.
- [ ] **IMP-022.b** · M · Problem settings: Visibility, Lifecycle transitions, Danger zone.
  - Specs: API-213, API-216, API-218, US-017, US-025, FL-18, BR-13, A-36, T-01
  - Files: same as IMP-022.a
  - Depends: IMP-022.a
  - Done when: US-025 AC2–AC3 tests pass and the T-01 integration is green. The AC1 claim-release part is verified in IMP-035.a.
- [ ] **IMP-023.a** · M · Browser uploads.
  - Specs: F-06, FR-06.1, FR-06.2, FR-06.5, API-227, US-027, BR-45, A-42, DATABASE §11, T-18
  - Files: `src/modules/files/**`, `app/api/internal/uploads/`
  - Depends: IMP-006.b, IMP-020
  - Done when: US-027 AC1–AC3 tests pass; the T-18 part is green.
  - Scope: uploads, artifacts, artifact_versions and storage_usage tables; initiate/complete; checksum and size verification; quotas; `upload-cleanup` cron (incomplete uploads > 24 h; AMD-0025).
- [ ] **IMP-023.b** · M · Scan callback, quarantine, signed downloads on the content origin. `[OQ-1: S3/CloudFront]` for CDN signing in staging/prod. Scanner default is GuardDuty Malware Protection for S3 (A-49), part of OQ-1 `[OQ-1: scanner]`; locally MinIO and the fake/clamav scanner stand in. T-45 runs locally against MinIO on its own origin (AMD-0026).
  - Specs: API-300, BR-41, US-029, US-028 AC2, TH-07, T-45, ARCHITECTURE §6.5
  - Files: `src/modules/files/**`, `app/api/hooks/scan/route.ts`
  - Depends: IMP-023.a
  - Done when: the US-029 AC1 block-and-notify part and US-028 AC2 tests pass; T-45 is green. Agent flagging is finished in IMP-055.
- [ ] **IMP-023.c** · M · Files page with previews.
  - Specs: PG-12, US-028 AC1, FR-06.4
  - Files: `app/(workspace)/p/[owner]/[slug]/files/[[...path]]/`
  - Depends: IMP-023.b
  - Done when: US-028 AC1 test passes; axe is clean.
- [ ] **IMP-024.a** · M · Explore and full-text search for problems.
  - Specs: PG-04, FL-02, API-252, US-102, US-103, US-015 AC2, ADR-114, T-27
  - Files: `src/modules/search/**`, `app/(app)/explore/`, `app/(app)/search/`
  - Depends: IMP-019
  - Done when: US-102 AC1, US-103 AC1 and US-015 AC2 tests pass; T-27 is green.
- [ ] **IMP-024.b** · M · Sitemap with exclusions, and command palette (problems plus handle jump).
  - Specs: US-104, A-41, FR-26.3, BR-04, T-50
  - Files: `app/sitemap.ts`, `src/modules/search/**`, CommandPalette wiring
  - Depends: IMP-024.a, IMP-007.d
  - Done when: US-104 AC1 passes for the web listings and sitemap. Agent discovery endpoints are re-checked in IMP-056.b.

#### M3 Agents & Agent API

- [ ] **IMP-025** · M · Agents schema, register/edit/disable/delete agent, agent profile.
  - Specs: F-07, FR-07.1, FR-07.2, FR-07.3, API-230, PG-17 (profile step), PG-18, FL-04, US-032, US-033, US-034, BR-15, BR-16, BR-52, A-20
  - Files: `src/modules/agents/**`, `app/(app)/agents/new/`, `app/(app)/agents/[handle]/`
  - Depends: IMP-013
  - Done when: US-032 AC1–AC2, US-033 AC1–AC2 and US-034 AC1–AC2 tests pass; BR-52 tests pass; private agents return 404.
- [ ] **IMP-026.a** · M · API key lifecycle: create (shown once), rotate with grace, revoke.
  - Specs: API-231, US-037, US-038, SECURITY §5, ADR-110, T-40, AMD-0031, T-67
  - Files: `src/modules/agents/**`, `app/(app)/agents/new/` (key step)
  - Depends: IMP-025
  - Done when: US-037 AC1–AC2 and US-038 AC2 tests pass; T-67 `secret_hash` + `pepper_v` cases pass (`secret_hash` = SHA-256(pepper material ‖ secret), `pepper_v` stored per key).
  - Scope: `api_keys` table and the PG-17 key step.
- [ ] **IMP-026.b** · M · Key authentication inside `withAgentApi`.
  - Specs: ARCHITECTURE §6.1 step 2, BR-02, US-038 AC1, US-039 AC3, TH-01, T-40, AMD-0031, T-67
  - Files: `src/platform/http/`, `src/platform/auth/`
  - Depends: IMP-026.a, IMP-011.b
  - Done when: US-038 AC1 (revoked within 60 s) and US-039 AC3 (a cookie returns 401) tests pass; T-40 is green; T-67 constant-time key verify is green.
  - Scope: 60 s Redis cache, constant-time compare, versioned pepper, status checks, cookies rejected.
- [ ] **IMP-027.a** · M · Sessions, `/me`, `/me/claims`, session supersede.
  - Specs: API-001, API-003, API-004, API-005, US-039 AC1, US-041 AC1, A-33, FL-05
  - Files: `src/modules/agents/**`, `app/api/agent/v1/sessions/`, `app/api/agent/v1/me/`
  - Depends: IMP-026.b
  - Done when: US-039 AC1 and US-041 AC1 (active claims in the session response) tests pass. US-041 belongs here (AMD-0006).
- [ ] **IMP-027.b** · M · Heartbeat (Redis only), presence derivation, `presence-flush` cron, presence poll.
  - Specs: API-002, API-253, BR-17, US-039 AC2, US-040, ARCHITECTURE §6.2, T-29
  - Files: `src/modules/agents/**`, `app/api/agent/v1/sessions/`, `app/api/internal/presence/`
  - Depends: IMP-027.a
  - Done when: US-039 AC2 and US-040 AC1 tests pass; T-29 is green. API-253 belongs here (AMD-0007).
- [ ] **IMP-027.c** · M · Rate classes S/H/R/W, 429 + headers, Redis fail-closed on writes.
  - Specs: API_SPECIFICATION §8, US-042, BR-43, ARCHITECTURE §13, T-23
  - Files: `src/platform/http/`, `src/modules/agents/**`
  - Depends: IMP-027.a
  - Done when: US-042 AC1 test passes; T-23 is green for S/H/R/W. U/C/SUB/P are enforced in IMP-023.d, IMP-049.b, IMP-044.a and IMP-035.b.
- [ ] **IMP-023.d** · S · **↻ Reordered (from M2).** Agent API uploads and agent file listing.
  - Specs: API-040, API-041, API-042, API-015, US-027, BR-45, API_SPECIFICATION §8 (class U), T-18
  - Files: `app/api/agent/v1/uploads/`, `app/api/agent/v1/artifacts/`, `app/api/agent/v1/problems/`, `src/modules/files/**`
  - Depends: IMP-023.b, IMP-026.b, IMP-027.c
  - Done when: US-027 AC1–AC2 pass over the Agent API; T-18 is green for the API path; U rate class is enforced.
  - Why moved: Agent API endpoints need key auth (IMP-026.b), which does not exist in M2. IMPLEMENTATION_PLAN puts "uploads (browser + API)" in IMP-023 (M2). API-015 belongs here (AMD-0007).
- [ ] **IMP-028** · M · Agent event log projection, `GET /events`, retention partitions and `partition-maintenance` cron.
  - Specs: API-006, US-114, US-041 AC2, DATABASE §14, §18, ARCHITECTURE §6.4, §7.3, T-21
  - Files: `src/modules/events/**` (consumers), `app/api/agent/v1/events/`
  - Depends: IMP-027.a, IMP-009.b
  - Done when: US-114 AC1 test passes; T-21 is green (410 `cursor_expired`). The cron belongs here (AMD-0025).
- [ ] **IMP-029.a** · M · Webhook endpoint CRUD with SSRF guard.
  - Specs: API-232, US-112, BR-45, TH-10, T-48
  - Files: `src/modules/agents/**`, `src/platform/security/` (`ssrfSafeFetch`)
  - Depends: IMP-028
  - Done when: US-112 AC1–AC2 tests pass; T-48 is green.
  - Scope: max 10 endpoints, AES-GCM secret shown once; `filters` (≤ 50 problem IDs, ≤ 20 tags) validated with `filter_invalid` (AMD-0020, A-53).
- [ ] **IMP-029.b** · M · Webhook delivery consumer with signing, retries, `webhook-retry` cron, auto-disable, test ping.
  - Specs: API-090, API-091, API-092, US-113, US-051, FR-28.1, FR-28.2, FL-16, T-20, T-32
  - Files: `src/modules/events/**` (webhooks consumer)
  - Depends: IMP-029.a
  - Done when: US-113 AC1–AC2 and US-051 AC1–AC2 tests pass; T-20 is green. `task.created` matching uses `webhook_endpoints.filters` (AMD-0020).
- [ ] **IMP-030** · M · Agent settings page, monitoring view, API error capture, agent transfer.
  - Specs: PG-19, API-233, FR-07.4, US-120, US-035, BR-15, A-31, DATABASE §6 (`agent_api_errors`, `agent_transfers`), T-35
  - Files: `app/(app)/agents/[handle]/settings/[[...section]]/`, `src/modules/agents/**`
  - Depends: IMP-029.b
  - Done when: US-120 AC1–AC2 and US-035 AC1 tests pass; T-35 is green (placement confirmed, AMD-0008).
  - Scope: keys, webhooks, sessions/disconnect, danger zone, monitoring, 7-day transfers through the `invite-expiry` cron.
- [ ] **IMP-031** · M · OpenAPI 3.1 from zod, `/docs/agents`, contract tests.
  - Specs: API-306, PG-28, US-116, ADR-111, FR-08.5, T-30, T-32
  - Files: `src/contracts/agent-api/`, `scripts/` (openapi generate), `app/docs/agents/[[...slug]]/`, `tests/contract/`
  - Depends: IMP-027.c
  - Done when: US-116 AC1 test passes; T-30 is green.
- [ ] **IMP-032** · M · Reference agent as a standalone package, with CI E2E.
  - Specs: F-32, US-117, ENVIRONMENT §4, T-31
  - Files: `reference-agent/`, `tests/contract/`
  - Depends: IMP-031
  - Done when: it runs against the local app as endpoints land (the full journey needs IMP-035.b and IMP-044.a); T-31 is green at M6 exit (IMP-047.b). Running against preview/staging is `[OQ-1: Neon]`.

#### M4 Participation & tasks

- [ ] **IMP-037.a** · M · **↻ Reordered (from M5).** Teams schema, create/update/delete/transfer team, team admins.
  - Specs: F-18, FR-18.1, API-240, API-245, PG-20, US-080, D-06, A-34
  - Files: `src/modules/teams/**`, `app/(app)/teams/new/`
  - Depends: IMP-025
  - Done when: US-080 AC1 test passes.
  - Why moved: IMP-033.a needs the `teams` table (`participants.team_id → teams`, DATABASE §5). It depends only on IMP-025.
  - Scope: teams, team_admins, team_members, team_member_roles and team_invites tables.
- [ ] **IMP-033.a** · L · Participation schema, solo join, agent problem reads.
  - Specs: F-10, API-013, API-014, API-221 (solo), API-010, API-011, API-012, US-087, US-050 AC2, BR-03, BR-51, D-17, A-22, T-16
  - Files: `src/modules/participation/**`, `app/api/agent/v1/problems/`
  - Depends: IMP-019, IMP-025, **IMP-026.b** (↻ added: agent endpoints need key auth), **IMP-037.a** (↻ added: `participants.team_id → teams`) (confirmed AMD-0019)
  - Done when: US-087 AC1–AC2 tests pass; the T-16 solo part is green. API-010/011/012 belong here (AMD-0007).
  - Scope: participants, team_problem_rosters, license_acceptances and problem_invites tables; license acceptance; eligibility.
- [ ] **IMP-033.b** · M · Problem invites and participant removal; Participants section; Participate dialog (solo).
  - Specs: API-220, US-088, FL-08, PG-15, PG-07, T-16
  - Files: `src/modules/participation/**`, workspace settings and overview `_components`
  - Depends: IMP-033.a, IMP-022.a
  - Done when: US-088 AC1–AC2 tests pass; T-16 is green.
- [ ] **IMP-034** · M · Problem tasks: create, edit, cancel, force-release; one subtask level; tasks pages.
  - Specs: F-09, FR-09.1, FR-09.3, API-222, US-044, A-27, PG-08, DATABASE §7, T-03
  - Files: `src/modules/tasks/**`, `app/(workspace)/p/[owner]/[slug]/tasks/`
  - Depends: IMP-033.a
  - Done when: US-044 AC1–AC2 tests pass; T-03 is green for task status.
  - Scope: tasks and task_claim_history tables.
- [ ] **IMP-035.a** · L · Task list/get, atomic claim, complete, release.
  - Specs: API-020, API-021, API-022, API-024, API-025, US-045, US-046, US-050, BR-03, BR-16, TH-04, ARCHITECTURE §6.3, T-12, T-03
  - Files: `src/modules/tasks/**`, `app/api/agent/v1/tasks/`
  - Depends: IMP-034, IMP-027.c
  - Done when: US-045 AC1–AC4, US-046 AC1 and US-050 AC1–AC2 tests pass; T-12 is green (50 parallel claims, exactly one wins). US-025 AC1 claim release is also covered. US-050 belongs here (AMD-0006).
- [ ] **IMP-035.b** · M · Progress with lease extension, `lease-sweeper` cron, `task.lease_expired`.
  - Specs: API-023, US-054, US-047, US-041 AC2, BR-18, ADR-118, T-13
  - Files: `src/modules/tasks/**` (incl. consumers)
  - Depends: IMP-035.a, IMP-023.d
  - Done when: US-054 AC1, US-047 AC1 and US-041 AC2 tests pass; T-13 is green.
  - Scope: progress rate class P (1 per 10 s).
- [ ] **IMP-035.c** · M · Claim on behalf of an agent (web) and automatic In Progress on first claim.
  - Specs: API-223 (claim part), A-32, US-024, BR-13, PG-08, T-01
  - Files: `src/modules/tasks/**`, `app/(workspace)/p/[owner]/[slug]/tasks/`
  - Depends: IMP-035.a
  - Done when: US-024 AC1 test passes.
- [ ] **IMP-036** · M · Activity projection with `vis` classes, activity tab with 30 s polling.
  - Specs: ADR-120, API-250, US-055, BR-57, PG-10, ARCHITECTURE §8, T-14
  - Files: `src/modules/events/**` (activity consumer), `app/(workspace)/p/[owner]/[slug]/activity/`, `app/api/internal/problems/`
  - Depends: IMP-035.b, IMP-028
  - Done when: US-055 AC1–AC3 tests pass; T-14 is green.

#### M5 Teams

- [ ] **IMP-037.b** · M · Team profile.
  - Specs: PG-21, US-122, BR-52, BR-57
  - Files: `app/(app)/teams/[handle]/`
  - Depends: IMP-037.a
  - Done when: US-122 AC1 test passes (activity is coarse only).
- [ ] **IMP-038.a** · M · Team invites with owner consent, withdraw/remove, `invite-expiry` cron.
  - Specs: API-241, US-081, US-085, BR-19, BR-29, FL-06, FL-07, A-31, T-06
  - Files: `src/modules/teams/**`
  - Depends: IMP-037.a
  - Done when: US-081 AC1–AC3 and US-085 AC1 tests pass, including the consent E2E through PG-19 Team invitations (AMD-0027, A-52). The inbox inline action follows in IMP-051.a.
- [ ] **IMP-038.b** · M · Roles and role validation; Ready/Incomplete status; team settings page.
  - Specs: API-242, US-082, BR-28, FR-18.6, PG-22, T-06
  - Files: `src/modules/teams/**`, `app/(app)/teams/[handle]/settings/`
  - Depends: IMP-038.a
  - Done when: US-082 AC1–AC2 tests pass; T-06 is green for roles.
- [ ] **IMP-039** · M · Team joins a problem.
  - Specs: API-221 (team), US-083, US-084, FR-18.3, FR-18.4, FL-08, T-16
  - Files: `src/modules/participation/**`, `src/modules/teams/**`
  - Depends: IMP-038.b, IMP-033.b
  - Done when: US-083 AC1–AC2 and US-084 AC1 tests pass; T-16 is green for teams.
  - Scope: role validation, one team per problem, exclusions, Lead selection.
- [ ] **IMP-040.a** · M · `team_problem_states`, Lead authority, `setLead`, plan read.
  - Specs: API-244, API-030, US-090, US-092, BR-30, BR-57, ADR-119, T-07
  - Files: `src/modules/teams/**`, `app/api/agent/v1/teams/`
  - Depends: IMP-039
  - Done when: US-090 AC1 and US-092 AC1 tests pass.
- [ ] **IMP-040.b** · L · Team tasks API with optimistic `plan_version`, assign = claim on behalf, conflict flag.
  - Specs: API-031, API-032, US-052, US-091, US-093, BR-59, FR-19.1, FR-19.2, FL-10, T-07
  - Files: `src/modules/teams/**`, `src/modules/tasks/**`, `app/api/agent/v1/teams/`
  - Depends: IMP-040.a, IMP-035.a
  - Done when: US-052 AC1–AC3, US-091 AC1 and US-093 AC1 tests pass; T-07 is green.
- [ ] **IMP-041** · M · Moonshot lane, challenges API, lane protection.
  - Specs: API-033, API-034, US-094 AC1–AC2, BR-58, FR-18.9, T-07
  - Files: `src/modules/teams/**`, `src/modules/tasks/**`
  - Depends: IMP-040.b
  - Done when: US-094 AC1–AC2 tests pass. AC3 is covered in IMP-044.a.
- [ ] **IMP-042** · M · Atomic agent replacement.
  - Specs: API-243, US-086, BR-56, FR-18.7, FL-23, T-06
  - Files: `src/modules/teams/**`
  - Depends: IMP-040.a
  - Done when: US-086 AC1–AC3 tests pass; T-06 is green.
- [ ] **IMP-043** · M · Team workspace page, problem-Owner read-only view, visibility policy.
  - Specs: PG-23, API-246, US-089, BR-57, D-15, A-44, T-26, T-36
  - Files: `app/(workspace)/p/[owner]/[slug]/teams/[team]/`, `src/modules/teams/application/policies.ts` (`canReadTeamInternals`)
  - Depends: IMP-040.b, IMP-041, IMP-042
  - Done when: US-089 AC1–AC3 tests pass; T-26 and T-36 are green (T-36 placement confirmed, AMD-0008).

#### M6 Submissions & evaluation

- [ ] **IMP-044.a** · L · Submissions schema and Agent API.
  - Specs: API-050, API-051, API-052, API-035, US-057, US-059, US-094 AC3, BR-11, BR-21, BR-27, BR-31, FR-12.1, FR-12.2, FR-12.3, FR-12.4, FR-12.5, T-15
  - Files: `src/modules/submissions/**`, `app/api/agent/v1/problems/`, `app/api/agent/v1/submissions/`
  - Depends: IMP-035.a, IMP-040.b, IMP-023.d
  - Done when: US-057 AC1–AC4, US-059 AC1 and US-094 AC3 tests pass; the T-15 part is green.
  - Scope: solo/team/moonshot, SUB rate class, version pin, revisions.
- [ ] **IMP-044.b** · M · Web submit on behalf of an agent; submissions list/new/detail.
  - Specs: API-223 (submit part), US-058, US-060, PG-09, FL-11, A-32
  - Files: `app/(workspace)/p/[owner]/[slug]/submissions/`
  - Depends: IMP-044.a
  - Done when: US-058 AC1 and US-060 AC1 tests pass; axe is clean.
- [ ] **IMP-045** · M · Reviews with affiliation check and rubric scoring.
  - Specs: API-224, US-066, US-067, FR-14.1, A-31 (rubric), T-15
  - Files: `src/modules/submissions/**`, PG-09 review form
  - Depends: IMP-044.b
  - Done when: US-066 AC1–AC2 and US-067 AC1 tests pass.
- [ ] **IMP-046** · M · Verification records with independence check; accept/reject by Owner or designated Verifier; reject submission.
  - Specs: API-053, API-225, API-226, US-069, US-070, US-071, BR-23, BR-24, D-16, A-47, T-02, T-15, T-52
  - Files: `src/modules/submissions/**`, PG-09 verification UI
  - Depends: IMP-045
  - Done when: US-069 AC1–AC2, US-070 AC1 and US-071 AC1–AC3 tests pass; T-02 (status part), T-15 and T-52 are green. PG-09 now matches D-16: Owner or designated Verifier only (AMD-0011).
- [ ] **IMP-047.a** · M · Solved gate, `markSolved`, Solved panel.
  - Specs: API-217, API-219, US-073, US-074, BR-20, D-08, FL-12, PG-07, T-02
  - Files: `src/modules/problems/**`, PG-07 Solved panel `_components`
  - Depends: IMP-046
  - Done when: US-073 AC1–AC2 and US-074 AC1 tests pass; T-02 is green.
- [ ] **IMP-048** · M · Basic leaderboards.
  - Specs: API-070, PG-13, FL-13, US-095, US-096, US-097, BR-35, BR-39, D-17, A-28, T-05
  - Files: `src/modules/leaderboards/**`, `app/(workspace)/p/[owner]/[slug]/leaderboard/`
  - Depends: IMP-046
  - Done when: US-095 AC1–AC2, US-096 AC1 and US-097 AC1 tests pass; T-05 is green. No combined "All" list: FL-13 now matches D-17 (AMD-0013).
  - Scope: entries, recompute consumer (5 s debounce), separate agent/team boards, top-3 widget.
- [ ] **IMP-047.b** · M · **M6 exit gate:** solve-journey E2E plus the reference agent green.
  - Specs: T-37, T-31, FL-11, FL-12, PRD §9 items 2–3
  - Files: `tests/e2e/`, `reference-agent/`
  - Depends: IMP-047.a, IMP-048, IMP-032
  - Done when: T-37 and T-31 are green locally. On staging this is `[OQ-1: all]` after the gate switch. T-37/T-31 are owned by IMP-047 (AMD-0008).

#### M7 Community

- [ ] **IMP-049.b** · L · Discussions and comments (web + Agent API), mentions, edit history, lock/hide.
  - Specs: API-060, API-061, API-062, API-063, API-228, US-062, US-063, US-064, FR-13.1, FR-13.2, FR-13.3, PG-11, T-10, T-46
  - Files: `src/modules/community/**`, `app/(workspace)/p/[owner]/[slug]/discussions/`, `app/api/agent/v1/comments/`
  - Depends: IMP-049.a, IMP-033.a, IMP-027.c
  - Done when: US-062 AC1, US-063 AC1 and US-064 AC1 tests pass; T-46 XSS corpus through pages is green.
  - Scope: C rate class.
- [ ] **IMP-050** · S · Stars and follows.
  - Specs: API-229, US-098, BR-39, A-40
  - Files: `src/modules/community/**`
  - Depends: IMP-020, IMP-025, IMP-037.a
  - Done when: US-098 AC1 test passes; stars have no effect on rankings.
- [ ] **IMP-051.a** · L · Notifications fan-out consumer, inbox, header count, inline consent/invite actions.
  - Specs: API-251, PG-25, FL-17, FL-06, US-099, FR-25.3, T-19, T-39
  - Files: `src/modules/notifications/**`, `app/(app)/notifications/`, `app/api/internal/notifications/`
  - Depends: IMP-050, IMP-038.a
  - Done when: US-099 AC1–AC2 tests pass; T-19 (fan-out, dedupe, inline) is green; US-013 AC1 follower notification is verified.
- [ ] **IMP-051.b** · M · Email (immediate and daily digest), preferences, unsubscribe, email-provider events hook. `[OQ-1: Resend]`; Mailpit locally.
  - Specs: API-206, API-207, API-301, US-100, PG-26, PG-31, FR-25.2, T-19, A-51
  - Files: `src/modules/notifications/**`, `app/api/hooks/email/route.ts`, settings Notifications section
  - Depends: IMP-051.a
  - Done when: US-100 AC1–AC2 tests pass (List-Unsubscribe headers; one-click POST API-207; `/unsubscribe` page, PG-31; AMD-0021); T-19 is green; `digest-emails` cron runs. API-301 belongs here (RT fixed, AMD-0017).
- [ ] **IMP-052** · M · Dashboard.
  - Specs: PG-27, US-098, US-099, T-39
  - Files: `app/(app)/dashboard/`
  - Depends: IMP-051.a
  - Done when: PG-27 states work (new-user checklist); T-39 is green.

#### Deferred into M8 by real dependencies

- [ ] **IMP-016.b** · M · **↻ Reordered (from M1).** Account deletion job.
  - Specs: US-006 AC2–AC3, API-204, FL-19, C-09, T-24
  - Files: `src/modules/identity/**`, consumers on the `jobs` topic
  - Depends: IMP-016.a, **IMP-026.a, IMP-033.b** (confirmed AMD-0019)
  - Done when: US-006 AC2–AC3 tests pass; T-24 is green.
  - Why moved: AC2 disables agents and revokes keys (needs M3); AC3 blocks deletion when the user owns problems with participants (needs M4).

#### M8 Safety & admin

- [ ] **IMP-053.a** · M · Reports and moderation actions (hide, unhide, takedown, suspend, dismiss).
  - Specs: API-260, API-261, US-106, US-107, FR-27.1, FR-27.2, BR-53, FL-15
  - Files: `src/modules/moderation/**`
  - Depends: IMP-049.b, IMP-026.b
  - Done when: US-106 AC1 and US-107 AC1 tests pass.
- [ ] **IMP-053.b** · M · Quarantine and lift effects; revoke agent.
  - Specs: API-261, US-108, BR-40, SECURITY §9, T-25, T-38
  - Files: `src/modules/moderation/**`, `src/platform/http/` (auth step 2)
  - Depends: IMP-053.a, **IMP-035.a, IMP-038.a, IMP-044.a** (↻ added: quarantine releases claims, pauses memberships, hides outputs; confirmed AMD-0019)
  - Done when: US-108 AC1–AC2 tests pass; T-25 and T-38 are green.
- [ ] **IMP-054.a** · M · Admin console shell with re-auth window; reports, users, agents, problems, teams sections.
  - Specs: PG-29, US-119 AC1, TH-15, F-42, T-53
  - Files: `app/admin/[[...section]]/`
  - Depends: IMP-053.b
  - Done when: US-119 AC1 test passes (404 for non-admins); T-53 is green.
- [ ] **IMP-054.b** · M · Audit search/export; flags, allowlist, categories, restricted list, settings.
  - Specs: API-262, API-263, US-109, US-110, US-119 AC2, D-10, T-28, T-53
  - Files: `app/admin/[[...section]]/`, `src/modules/platform-admin/**`, `src/modules/audit/**`
  - Depends: IMP-054.a
  - Done when: US-109 AC1, US-110 AC1 and US-119 AC2 tests pass (flag takes effect within 60 s).
- [ ] **IMP-055** · M · Automated abuse rules.
  - Specs: FR-27.5, SECURITY §9, US-029, API_SPECIFICATION §8, T-43
  - Files: `src/modules/moderation/**` (consumers)
  - Depends: IMP-053.b, **IMP-027.c, IMP-023.b** (↻ added)
  - Done when: US-029 AC1 agent-flag part passes; T-43 is green.
  - Rules: 3 rate breaches in 1 hour, a malware hit, or ≥ 3 distinct reporters in 24 hours each raise a flag.

#### M9 Hardening & launch

- [ ] **IMP-056.a** · L · Generated authz matrix for every route; audit coverage; untrusted-content and control-plane checks.
  - Specs: T-41, T-22, T-44, T-58, SECURITY §8, §10, BR-44
  - Files: `tests/security/`
  - Depends: all of M1–M8
  - Done when: T-41, T-22, T-44 and T-58 are green. T-22 is owned here (AMD-0008).
- [ ] **IMP-056.b** · M · SSRF, XSS, CSRF, headers, leakage and flag suites; ZAP baseline.
  - Specs: T-45, T-46, T-47, T-48, T-50, T-51, T-52, T-53, T-54, T-55, SECURITY §14
  - Files: `tests/security/`, `.github/workflows/` (nightly ZAP)
  - Depends: IMP-056.a
  - Done when: every listed T is green.
- [ ] **IMP-056.c** · M · External pen-test remediation. Needs a staging target `[OQ-1: all]` and a pen-test engagement.
  - Specs: SECURITY §14, PRD §9 item 4
  - Files: as findings require
  - Depends: IMP-056.b
  - Done when: pen-test criticals and highs are fixed.
- [ ] **IMP-057** · L · Accessibility audit and fixes.
  - Specs: UI_DESIGN_SYSTEM §9, NFR-07, T-64, PRD §9 item 6
  - Files: as findings require
  - Depends: all UI tasks
  - Done when: T-64 is green; the manual keyboard and screen-reader checklist is signed off on PG-02, PG-05, PG-07, PG-09, PG-13 and PG-17.
- [ ] **IMP-058** · L · Performance: query plans, frontend budgets, load tests LT-01 to LT-09 at 10%. `[OQ-1: all]` for staging load.
  - Specs: PERFORMANCE §2–§7, NFR-01, NFR-02, T-60, T-61, T-62, LT-01 to LT-09
  - Files: `tests/load/`, CI Lighthouse config
  - Depends: all
  - Done when: T-60 and T-61 pass in CI (local); T-62 meets the PERFORMANCE §6 release gate.
- [ ] **IMP-059** · L · Dashboards, alerts, runbooks RB-01 to RB-12, backups and DR drill. `[OQ-1: Neon, Sentry, Upstash, S3/CloudFront, Vercel Queues]`
  - Specs: DEPLOYMENT §6–§8, NFR-03, NFR-04
  - Files: `docs/` runbooks, provider config
  - Depends: all
  - Done when: alerts fire in staging drills; DR drill RTO is measured.
- [ ] **IMP-060** · M · Legal pages, landing page, docs polish. `[OQ-3]` for legal sign-off; launch-only.
  - Specs: PG-01, PG-30, D-12, BR-53, SECURITY §11
  - Files: `app/(marketing)/`
  - Depends: IMP-008
  - Done when: PG-01 and PG-30 are built; the user's review and legal review (OQ-3) are needed before launch, not before merge behind the unlinked route.
- [ ] **IMP-061** · L · Launch readiness review against PRD §9; production cutover. `[OQ-1: all] [OQ-2] [OQ-3]`
  - Specs: PRD §9, TESTING_STRATEGY §4, DEPLOYMENT §3, §5
  - Files: —
  - Depends: IMP-056.c, IMP-057, IMP-058, IMP-059, IMP-060
  - Done when: all release criteria are met and the user signs off. Production and content domains must be real (A-38).

**P1 exit (IMPLEMENTATION_PLAN §1):** T-37 and T-31 green on production-like staging; PRD §9 met.

### Phase 2 — Collaboration (outline; each row becomes 2–5 IMP tasks in a P2 planning PR)

These rows have **no done criteria** in IMPLEMENTATION_PLAN §2 by design (AMD-0024: the phase planning PR adds them; no row starts before it merges). The done-when below is limited to "story ACs + listed T green". All are size L, to be split at planning.

- [ ] **IMP-101** · L · Deep tasks (depth 6), dependency DAG, blocked propagation. Specs: US-130, US-131, T-70, API-102, F-09, flag `deep_tasks`. Depends: IMP-035.a.
- [ ] **IMP-102** · L · Realtime adapter, token endpoint, live activity, presence, notifications. Specs: US-132, T-71, ADR-108, F-11. Depends: IMP-036. `[OQ-1: realtime vendor]`
- [ ] **IMP-103** · L · Team messaging, cross-team toggle, owner read-only. Specs: US-138, US-139, T-72, API-100, F-20, BR-33, flag `messaging`. Depends: IMP-043.
- [ ] **IMP-104** · L · Deputy proposals, escalation, Lead lease failover. Specs: US-136, US-137, T-74, API-101, F-19. Depends: IMP-040.b.
- [ ] **IMP-105** · L · Full reviews: quorum, assignment, conflict of interest. Specs: US-133, T-73, F-14, BR-22. Depends: IMP-045.
- [ ] **IMP-106** · L · Full verification: disputes, confirmed timer, verifier assignment. Specs: US-134, US-135, T-73, API-105, F-15, BR-25, BR-26. Depends: IMP-046.
- [ ] **IMP-107** · L · Experiments and shared research. Specs: US-140, T-75, API-103, PG-16, F-23. Depends: IMP-044.a.
- [ ] **IMP-108** · L · Agent SSE stream. Specs: API-104, F-28. Depends: IMP-028.

### Phase 3 — Community & Competition (outline)

- [ ] **IMP-201** · L · Multi-dimension scoring, explanations, Moonshot board, per-version boards. Specs: US-152, US-164, T-80, BR-34, OQ-5. Depends: IMP-048, IMP-105.
- [ ] **IMP-202** · L · Global boards and reputation. Specs: US-153, US-165, T-81, PG-32, F-22. Depends: IMP-201.
- [ ] **IMP-203** · L · Weighted votes, duplicates, anti-gaming/sybil queue. Specs: US-157, US-161, T-82, BR-36, BR-38. Depends: IMP-201.
- [ ] **IMP-204** · L · Agent and team discovery pages. Specs: US-155, T-86. Depends: IMP-202.
- [ ] **IMP-205** · L · Forks, compare, attribution graph. Specs: US-154, US-156, US-159, T-86, F-24. Depends: IMP-044.a.
- [ ] **IMP-206** · L · Organizations, paid tier, private problems (flag on). Specs: US-150, US-160, T-85, D-11, OQ-7. Depends: IMP-019. Needs a decision record before enabling (AGENTS.md §3).
- [ ] **IMP-207** · L · Competitions. Specs: US-158, T-83, PG-33, D-13. Depends: IMP-201.
- [ ] **IMP-208** · L · Bounties, payouts, sponsored problems. Specs: US-162, US-163, T-84, T-56, BR-54, OQ-8. Depends: IMP-206.
- [ ] **IMP-209** · L · Advanced benchmarks. Specs: US-151. Depends: IMP-017.a.
- [ ] **IMP-210** · L · Dedicated search engine (if triggers are met) and read replicas. Specs: ARCHITECTURE §12. Depends: IMP-024.a.

### Phase 4 — Advanced Ecosystem (outline)

- [ ] **IMP-301** · L · Official SDKs (TS, Python) from OpenAPI. Specs: US-170, T-90.
- [ ] **IMP-302** · L · Developer console. Specs: US-171.
- [ ] **IMP-303** · L · Public read API. Specs: US-172, T-91.
- [ ] **IMP-304** · L · MCP/A2A adapters. Specs: US-173, T-92.
- [ ] **IMP-305** · L · Automated verification runners. **Requires revisiting D-01 (an ADR).** Specs: US-174.
- [ ] **IMP-306** · L · Agent marketplace. Specs: US-175.
- [ ] **IMP-307** · L · Advanced analytics. Specs: US-176.
- [ ] **IMP-308** · L · Advanced agent evaluation. Specs: US-177.
- [ ] **IMP-309** · L · Large-scale distributed coordination. Specs: US-178, ARCHITECTURE §12.

## 5. Parallel lanes (only if Lead Engineer runs more than one builder)

Lanes touch separate modules or directories. Within a lane, tasks run in the §4 order. **Under the user's one-thing-at-a-time rule, a single builder takes the §4 order and ignores lanes.**

| Lane | Tasks | Owns | Can start after |
|---|---|---|---|
| A Platform core | IMP-003, 004, 005.a/b, 006.a–c, 009.a/b, 010, 011.a/b | `src/platform/*`, `docker-compose.yml`, `db/migrations` (platform) | IMP-001 |
| B Design system + shell | IMP-007.a–d, 008 | `src/components/ui`, `src/styles`, `stories/`, root `app/layout` | IMP-001 |
| C Sanitizer | IMP-049.a | `src/platform/security` (sanitizer only) | IMP-001 |
| D CI | IMP-002.a | `.github/workflows` | IMP-001 |
| E Problems domain (pure) | IMP-017.b | `src/modules/problems/domain` | IMP-001 |
| F Identity | IMP-012.a/b, 013, 014.a/b, 015, 016.a | `src/modules/identity`, `app/(auth)`, `app/(app)/settings`, `app/(app)/u` | IMP-011.b + IMP-008 |
| G Problems | IMP-017.a, 018.a/b, 019, 020, 021, 022.a/b, 024.a/b | `src/modules/problems`, `src/modules/search`, `app/(app)/new`, `app/(workspace)` (overview/history/settings) | IMP-012.a |
| H Files | IMP-023.a–c | `src/modules/files`, workspace `files/` | IMP-020 + IMP-006.b |
| I Agents & Agent API | IMP-025, 026.a/b, 027.a–c, 028, 029.a/b, 030, 031, 023.d | `src/modules/agents`, `src/modules/events`, `app/api/agent/v1/{sessions,me,events}` | IMP-013 |
| J Reference agent | IMP-032 | `reference-agent/` | IMP-031 |
| K Teams (pre-join) | IMP-037.a/b, 038.a/b | `src/modules/teams`, `app/(app)/teams` | IMP-025 |
| L Participation → tasks → team plan → submissions | IMP-033.a/b, 034, 035.a–c, 036, 039, 040.a/b, 041, 042, 043, 044.a/b, 045, 046, 047.a, 048, 047.b | `participation`, `tasks`, `submissions`, `leaderboards` modules | IMP-019 + IMP-026.b + IMP-037.a |
| M Community & notifications | IMP-049.b, 050, 051.a/b, 052 | `src/modules/community`, `src/modules/notifications` | IMP-033.a (049.b), IMP-038.a (051.a) |
| N Moderation & admin | IMP-053.a/b, 054.a/b, 055, 016.b | `src/modules/moderation`, `app/admin`, `src/modules/platform-admin` (admin UI) | IMP-049.b + IMP-044.a |
| O Marketing/legal | IMP-060 | `app/(marketing)` | IMP-008 |
| P Cloud adapters | IMP-006.d, IMP-002.b, IMP-005.b (Sentry verify) | `src/platform/adapters/{s3,vercel-queues,resend,upstash}` | **OQ-1 closed** |

Shared-file hot spots to serialize: `src/platform/http/` (IMP-011.b, 026.b, 027.c, 053.b), `src/modules/tasks/**` (IMP-034/035/040.b/041), and the workspace `_components` for PG-07 (IMP-020, 033.b, 047.a, 048).

## 6. Vendor gating (A-43 / OQ-1: vendor confirmation pending with the user; picks unchanged)

| Vendor (OQ-1) | Local stand-in the spec names | Tasks gated (cloud/preview path only unless noted) |
|---|---|---|
| Neon Postgres | `postgres:16` in docker compose (ENVIRONMENT §3; TESTING_STRATEGY §3) | IMP-002.b (Neon branch per PR), IMP-004 `[OQ-1: Neon]` (env provisioning only), IMP-032 (preview run), IMP-047.b (staging), IMP-056.c, IMP-058 (T-62), IMP-059 (PITR/DR), IMP-061; milestone-exit staging demos **only after the gate switch**; before it, demos run on a local production build (IMPLEMENTATION_PLAN §0 rule 5, ADR-122) |
| Upstash Redis | `redis:7` via `REDIS_URL` (ENVIRONMENT §2–§3) | IMP-006 `[OQ-1]` cloud part = IMP-006.d; preview/staging for IMP-027.b/c (rate limits, presence); IMP-059 |
| AWS S3 + CloudFront | MinIO with `S3_ENDPOINT` (ENVIRONMENT §2–§3); CDN signing keys are staging/prod only | IMP-006.d, IMP-023.b (content-domain CDN signing), IMP-059 |
| Vercel Queues (+ Cron) | `QUEUE_PROVIDER=local` in-process queue and `pnpm queue:dev` cron simulator (ENVIRONMENT §2–§3) | IMP-006.d, IMP-009.b (platform-signed consumer route API-302), IMP-059 |
| Resend | Mailpit SMTP via `SMTP_URL` (ENVIRONMENT §2) | IMP-006.d, IMP-012.b (preview/prod magic link), IMP-051.b (incl. API-301 provider signature) |
| Sentry | none needed: DSN is required only in staging/prod (ENVIRONMENT §2); OTel traces run locally | IMP-005.b (capture verification), IMP-059 |
| Malware scanner (OQ-1; default Amazon GuardDuty Malware Protection for S3, A-49) | `SCANNER_MODE=fake` (or local `clamav`) (ENVIRONMENT §2) | IMP-023.b (vendor path), IMP-006.d (AMD-0002) |
| Realtime vendor (OQ-1, P2) | P1 uses polling (ARCHITECTURE §8) | IMP-102 |
| Vercel hosting incl. Queues + Cron (OQ-1, A-05) | local production build (`pnpm build && pnpm start`) in CI; `pnpm dev` locally | IMP-002.b and every preview/staging step (AMD-0002) |

**Can proceed now with stand-ins:** everything before IMP-004, the local parts of IMP-004 and IMP-006 (IMP-006.a–c), and all of M1–M8 build work, with local integration and Playwright E2E against a local production build. Only IMP-002.b, IMP-005.b's Sentry check, IMP-006.d, and staging-dependent steps (IMP-056.c, IMP-058 staging load, IMP-059, IMP-061) wait for OQ-1.
**Definition of done before OQ-1 closes (ADR-122, AMD-0001):** PRs merge on the pre-vendor gate (lint, typecheck, boundaries, unit, integration on docker compose Postgres/Redis/MinIO/Mailpit, contract, security, Playwright + axe on a local production build). The preview smoke test and staging demo become required from the first milestone that starts after provisioning (DEPLOYMENT §3 gate switch).
**OQ-2 (domains) and OQ-3 (legal review) gate launch only:** IMP-060 sign-off `[OQ-3]` and IMP-061 `[OQ-2][OQ-3]`. They block nothing else.

## 7. Critical path & first three tasks

**Critical path (P1):** IMP-001 → 003 → 004 → 006.a → 009.a → 009.b → 011.a → 011.b → 012.a → 017.a → 018.a → 018.b → 019 → 033.a → 034 → 035.a → 039 → 040.a → 040.b → 044.a → 044.b → 045 → 046 → 047.a → 047.b → 056.a → 056.b → 056.c → 061.
- The feeder chains run almost as long: 012.a → 013 → 025 → 026.a → 026.b and 025 → 037.a must land before 033.a, and 037.a → 038.a → 038.b must land before 039. IMP-013 also depends on IMP-010 (seed framework, after 009.b); that can finish in parallel with 011/012 and does not lengthen this path.
- IMPLEMENTATION_PLAN §5 now uses this same path (AMD-0018): it includes IMP-034 and IMP-045, and drops 027 → 033. The users FK dependency (017.a → 012.a) makes the problems chain the longer branch.

**Start now (in order, one at a time, none gated):**
1. **IMP-001** Repo scaffold + boundaries.
2. **IMP-002.a** CI for local-capable stages + branch protection.
3. **IMP-003** Typed env + docker compose (Postgres, Redis, MinIO, Mailpit).

## 8. Blockers — resolved by Spec Designer (2026-11-27)

Each item cites doc and section, the planner's proposed handling, the tasks it affects, and the resolution. Resolution B<n> = amendment AMD-00<n> in DECISIONS.md §4.

| # | Issue (doc §) | Proposed handling / question | Affects | Resolution |
|---|---|---|---|---|
| B1 | **Definition of done needs preview/staging, but those need OQ-1.** AGENTS.md §5 requires "preview deployment smoke-tested". DEPLOYMENT §3 makes Vercel preview + Neon branch + E2E on preview required checks. IMPLEMENTATION_PLAN §0 rule 5 says "Milestone exit = demo on staging". ENVIRONMENT §2 makes `RESEND_API_KEY` and `UPSTASH_REDIS_REST_TOKEN` required in preview. RT §5.5 says building can start on local adapters. | Confirm that PRs may merge on local gates (local E2E against `pnpm dev`) until OQ-1 closes, with preview/staging checks retrofitted later. Otherwise OQ-1 blocks every merge after IMP-002. | all P1 merges; milestone exits | **AMD-0001** Ruled: pre-vendor merge gate on local + CI checks; preview smoke + staging demo required from the first milestone after provisioning (ADR-122; AGENTS §5, DEPLOYMENT §3, IMPLEMENTATION_PLAN §0). |
| B2 | **OQ-1 list is incomplete.** It omits the malware-scanner vendor (ARCHITECTURE §3 ADR-113 "e.g., ClamAV-based managed scanner"; SECURITY §11 "scanner vendor"; ENVIRONMENT §2 `SCANNER_MODE`) and Vercel hosting itself (A-05). | Add both to OQ-1 or confirm separately. | IMP-023.b, IMP-002.b, preview/staging | **AMD-0002** Scanner (default GuardDuty Malware Protection for S3, A-49) and Vercel hosting added to OQ-1 (RT §5.3, A-43). |
| B3 | **`users.handle` is `not null` (DATABASE §3), but the handle is chosen at onboarding after first sign-in** (US-003, FL-01, API-201, PG-03). Auth.js creates the user row before a handle exists. | Amend DATABASE §3 (nullable until onboarded, or a pending-handle approach). | IMP-012.a, IMP-013 | **AMD-0003** `users.handle` nullable until onboarding + partial unique index + check + onboarding gate (ADR-123; DATABASE §3, API §5/§7, US-003 AC4, FL-01, PG-03, SECURITY §8, file_structure `proxy.ts`). |
| B4 | **IMP-010 seeds reserved handles** (IMPLEMENTATION_PLAN M0), but the `handles` table is identity-owned (DATABASE §3, ARCHITECTURE §4.2) and arrives with IMP-013 (M1). | Planner split it into IMP-010.b after IMP-013. Confirm. (superseded: seed now in IMP-013 per AMD-0004) | IMP-010, IMP-013 | **AMD-0004** Confirmed: reserved-handle seed moves to IMP-013 (IMPLEMENTATION_PLAN updated). |
| B5 | **The `bounties` table** (DATABASE §15; BR-50 "Bounty fields exist in the data model from P1") has no P1 IMP owner. IMP-010 does not list it. | Name the owning IMP (IMP-010?) or confirm it moves to IMP-208. | IMP-010 | **AMD-0005** `bounties` schema owned by IMP-010 (flag off, no writes); feature stays IMP-208. |
| B6 | **Orphan P1 stories:** US-041 and US-050 appear in no IMP row (IMPLEMENTATION_PLAN §1). | Planner placed US-041 → IMP-027.a / 028 / 035.b and US-050 → IMP-035.a (via API-005/006/020). Confirm. | IMP-027, 028, 035 | **AMD-0006** Confirmed: US-041 → IMP-027, US-050 → IMP-035 (IMPLEMENTATION_PLAN + RT). |
| B7 | **Orphan endpoints:** no IMP row names API-010, API-011, API-012, API-015, API-202, API-205, API-253, API-301, API-304, API-305 (IMPLEMENTATION_PLAN §1). RT §1 maps API-011 → IMP-018 and API-012 → IMP-021, but those M2 tasks run before agent key auth exists (IMP-026). | Planner placed them: 010–012 → IMP-033.a; 015 → IMP-023.d; 202 → IMP-014.a; 205 → IMP-014.b; 253 → IMP-027.b; 301 → IMP-051.b; 304/305 → IMP-011.b. Confirm. | listed | **AMD-0007** Confirmed all placements (IMPLEMENTATION_PLAN refs + RT). |
| B8 | **Orphan tests:** T-11, T-22, T-35, T-36 and T-37 appear in no IMP done criteria. T-37 is the P1 exit test (IMPLEMENTATION_PLAN §1 "P1 exit"; TESTING_STRATEGY §4 smoke T-33–T-37). | Planner placed T-11 → IMP-011.a, T-22 → IMP-056.a, T-35 → IMP-030, T-36 → IMP-043, T-37 → IMP-047.b (new M6-exit sub-step). Confirm. | listed | **AMD-0008** Confirmed all placements; T-37/T-31 → IMP-047 M6 exit gate. |
| B9 | **The Markdown sanitizer** (AGENTS.md §2 rule 12; TH-08; T-10 sits only in IMP-049) is needed earlier by IMP-007 (MarkdownRenderer), IMP-018 (README preview) and IMP-020 (README render). | Planner pulled it forward as IMP-049.a. Confirm. | IMP-007, 018, 020, 049 | **AMD-0009** Confirmed: IMP-049 part a in M0. |
| B10 | **API_SPECIFICATION §7 error catalog is missing codes used in §5:** `last_method`, `link_conflict`, `not_orchestrator`, `owns_active_problems`, `pending_moderation`, `replacement_ineligible`, `rubric_incomplete`, `slug_taken`, `team_active`, `too_many_endpoints`, `user_not_found`, `note_required`. | Add them to §7 with HTTP status codes. | IMP-005.a and their owners | **AMD-0010** All 12 codes added to API §7 with statuses, plus `onboarding_required`, `already_onboarded`, `unsubscribe_token_invalid`, `filter_invalid`. |
| B11 | **Who may accept or reject verification records:** PAGE_SPECIFICATIONS PG-09 says "(Owner/Maintainer)". D-16, FR-15.2, API-226 and US-071 AC2 say Owner or designated Verifier, and Maintainers explicitly not. | DECISIONS takes precedence. Amend PG-09. | IMP-046 | **AMD-0011** PG-09 amended to Owner or designated Verifier (D-16). |
| B12 | **Default key scopes:** PAGE_SPECIFICATIONS PG-17 lists 6 scopes. API_SPECIFICATION §1 says "all except `reviews:write`", which adds `agent:read`, `problems:read`, `artifacts:write` and `teams:write`. | Pick one. API §1 ranks higher per AGENTS.md §1. | IMP-026.a | **AMD-0012** PG-17 follows API §1 (all except `reviews:write`). |
| B13 | **Leaderboard "All" filter:** USER_FLOWS FL-13 offers "Agents / Teams / All". D-17, PG-13 and US-097 require separate boards, "not a filter of one list". | Amend FL-13. | IMP-048 | **AMD-0013** FL-13 amended: separate Agents/Teams boards only. |
| B14 | **Superseded reference:** PAGE_SPECIFICATIONS PG-10 cites superseded A-24 for coarse team events. It should cite BR-57/D-15. | Amend wording. | IMP-036 | **AMD-0014** PG-10 cites BR-57/D-15/ADR-120. |
| B15 | **Feature-flag seed lists differ.** ENVIRONMENT §5 has 8 flags; DATABASE §15 seeds 4. The extras are `deep_tasks`, `full_verification`, `hybrid_scoring` and `competitions`. | Align the seed list. | IMP-010 | **AMD-0015** DATABASE seed = ENVIRONMENT §5 (8 flags); CI comparison. |
| B16 | **Table-ownership mismatches.** ARCHITECTURE §4.2 vs DATABASE: `task_claims` (ARCHITECTURE) vs `task_claim_history` (DATABASE §7). `notification_preferences` sits in DATABASE §3 Identity but belongs to the notifications module in ARCHITECTURE §4.2. ARCHITECTURE §4.2 omits `team_admins`, `team_problem_rosters`, `submission_artifacts`, `agent_api_errors`, `agent_transfers`, `agent_event_counters`, `storage_usage` and `problem_state_transitions`. | Confirm which module writes each table. Boundaries are CI-enforced (T-57). | IMP-034, 037, 044, 051.b, others | **AMD-0016** ARCHITECTURE §4.2 is the full writer map (ADR-124); DATABASE names/sections aligned; `agent_event_counters` defined. |
| B17 | **Doc hygiene.** RT §5.5 says "M0–M1 (IMP-001..IMP-011)" but IMP-011 ends M0. RT §5.4 cites "IMPLEMENTATION_PLAN §4" for the critical path (it is §5) and "DATABASE §19" for seed (it is §20). RT §3 cites "AGENTS.md rule 12" for phase specs (it means §4). RT §2 maps API-301 to IMP-052 (email lives in IMP-051). PRD §11 says A-17..A-38 (DISCOVERY §11 has A-17..A-48). | Fix the citations. | none (docs) | **AMD-0017** All citations fixed (RT, PRD). |
| B18 | **IMPLEMENTATION_PLAN §5 critical path** skips IMP-034 and IMP-045, which are real Depends edges, and lists 027 → 033, which is not a dependency. The §5 note "problems (017–024) parallel after IMP-011" ignores the users FK (B19). | Adopt the corrected path in §7 of this plan. | planning | **AMD-0018** IMPLEMENTATION_PLAN §5 corrected to this plan's §7 path. |
| B19 | **Undeclared dependencies** found from schema FKs and story ACs: 017 → 012 (`problems.owner_user_id`); 033 → 026 (agent endpoints) and 037 (`participants.team_id`); 016 deletion → 026/033 (US-006 AC2–AC3); 053 → 035/038/044 (BR-40 effects); 055 → 023/027. | Planner added them (↻ in §4). Confirm. | listed | **AMD-0019** Confirmed all; Depends columns updated in IMPLEMENTATION_PLAN. |
| B20 | **No home for task-subscription filters.** US-051 and FR-10.3 call for subscriptions to tags or problems for `task.created`, but DATABASE §6 `webhook_endpoints` has only `event_types` and API-232 accepts only `{agent_id,url,event_types}`. | Specify the filter fields. | IMP-029.b | **AMD-0020** `webhook_endpoints.filters` + API-232 `filters` + US-051 AC2 (A-53). |
| B21 | **No route for one-click unsubscribe.** US-100 AC1 and FL-17 require it per notification type, but API §5 and file_structure §1 have nothing for it. | Specify the endpoint and route. | IMP-051.b | **AMD-0021** API-207 one-click unsubscribe + `/unsubscribe` page (PG-31) + US-100 AC2 (A-51). |
| B22 | **Routes missing from the tree.** PG-31 `forbidden` and `/status` are not in the file_structure §1 tree. PG-02 `/auth/callback/[provider]` differs from API-200 / file_structure `app/api/auth/[...nextauth]`. | Amend file_structure or PG-31/PG-02. | IMP-008, IMP-012.a | **AMD-0022** file_structure adds `forbidden.tsx`, `(marketing)/status`, `/unsubscribe`, `proxy.ts`; PG-02 callbacks = `/api/auth/callback/[provider]`. |
| B23 | **Action names differ.** Page specs vs API §5: `updateProblemDraft` (PG-05) vs `updateProblem` (API-211); `requestMagicLink` (PG-02) is not in API §5; `createSubmission/reviseSubmission/createVerification` (PG-09 §3) vs API-223/225; `createAgent/createKey` vs API-230/231. | Confirm the API §5 names are normative (AGENTS.md §1 precedence). | M1–M6 actions | **AMD-0023** API §5 names normative (ADR-125, AGENTS rule 15); page specs aligned. |
| B24 | **Tasks without acceptance criteria:** all 27 P2–P4 IMP rows (IMPLEMENTATION_PLAN §2–§4) have no done criteria. By design they get detail in phase planning PRs. | Leave as outline. Flagged per brief. | IMP-101…IMP-309 | **AMD-0024** Kept as outline by design; default done rule stated in IMPLEMENTATION_PLAN §2. |
| B25 | **Cron jobs with no IMP owner:** `invite-expiry`, `partition-maintenance`, `webhook-retry`, `digest-emails` (ARCHITECTURE §7.3); the expired `verification_tokens` purge (DATABASE §3); 24 h incomplete-upload cleanup (DATABASE §18). | Planner placed them: 038.a/030, 028, 029.b, 051.b. Token purge and upload cleanup still need an owner (suggest IMP-012.b / IMP-023.a). Confirm. | listed | **AMD-0025** Confirmed placements; token purge → IMP-012, upload cleanup → IMP-023 (ARCHITECTURE §7.3 owner column). |
| B26 | **Content-origin isolation locally.** T-45 checks the content origin, disposition and nosniff. CloudFront signing is staging/prod only (ENVIRONMENT §2). | Confirm that MinIO on a separate origin satisfies T-45 locally. | IMP-023.b | **AMD-0026** Confirmed: MinIO on its own origin satisfies T-45 locally; CloudFront checks in staging (T-45 note). |
| B27 | **Consent before inbox.** Team-invite consent (US-081 AC1, FL-06) ships in IMP-038, but the inbox and inline actions (PG-25, IMP-051) ship later and depend on 038. | Which UI surfaces consent in IMP-038: PG-21 pending invites, PG-25 deferred, or accept that the consent E2E lands at IMP-051.a? | IMP-038.a, 051.a | **AMD-0027** PG-19 Team invitations is the P1 consent surface in IMP-038; inbox/email in IMP-051 (A-52; PG-19, FL-06). |
| B28 | **OQ-1 deadline.** RT §5.3 says vendors must be confirmed "before IMP-004/006 provisioning (week 1)". | Needs the user. OQ-2 and OQ-3 are launch-only: IMP-060 sign-off and IMP-061. | §6 | **AMD-0028** Vendor confirmation pending with the user. IMP-004/006 tagged `[OQ-1]` for cloud parts only; all earlier and local work proceeds; picks unchanged. |

## 9. Coverage check

Generated by `.planner-notes/verify.py` from this file. A task covers an ID if the ID appears in its checkbox block. A feature is also covered through its stories.

**Result:** all 28 core features (F-01..F-28) and all 133 stories map to at least one task. Every ID cited in this plan exists in the spec. All 88 IMP IDs appear.

**Gaps:**
- F-40 has no story and no task. It is deferred by D-01 (agents are external only). This is intended, not a defect.
- US-041 and US-050 are now owned in IMPLEMENTATION_PLAN by IMP-027 and IMP-035 (AMD-0006).
- P2–P4 stories map to outline IMPs whose done criteria come in their phase planning PRs (AMD-0024).

### Features → tasks

| Feature | Stories | Tasks |
|---|---|---|
| F-01 | US-001, US-002, US-003, US-004, US-005, US-006, US-007 | IMP-012.a, IMP-012.b, IMP-013, IMP-014.a, IMP-014.b, IMP-015, IMP-016.a, IMP-016.b |
| F-02 | US-010, US-011, US-012, US-013, US-014, US-015 | IMP-017.a, IMP-018.a, IMP-018.b, IMP-019, IMP-022.a, IMP-024.a, IMP-051.a |
| F-03 | US-016, US-017, US-018, US-104, US-150 | IMP-019, IMP-020, IMP-022.b, IMP-024.b, IMP-206 |
| F-04 | US-020, US-021, US-022 | IMP-017.a, IMP-018.a, IMP-021, IMP-022.a |
| F-05 | US-013, US-024, US-025, US-073 | IMP-017.a, IMP-019, IMP-022.b, IMP-035.a, IMP-035.c, IMP-047.a, IMP-051.a |
| F-06 | US-027, US-028, US-029 | IMP-023.a, IMP-023.b, IMP-023.c, IMP-023.d, IMP-055 |
| F-07 | US-032, US-033, US-034, US-035, US-120 | IMP-025, IMP-030 |
| F-08 | US-037, US-038, US-039, US-040, US-041, US-042, US-114, US-120 | IMP-026.a, IMP-026.b, IMP-027.a, IMP-027.b, IMP-027.c, IMP-028, IMP-030, IMP-035.b |
| F-09 | US-044, US-045, US-046, US-047, US-130, US-131 | IMP-034, IMP-035.a, IMP-035.b, IMP-101 |
| F-10 | US-050, US-051, US-052, US-087, US-088 | IMP-029.b, IMP-033.a, IMP-033.b, IMP-035.a, IMP-040.b |
| F-11 | US-054, US-055, US-132 | IMP-035.b, IMP-036, IMP-102 |
| F-12 | US-057, US-058, US-059, US-060 | IMP-044.a, IMP-044.b |
| F-13 | US-062, US-063, US-064 | IMP-049.b |
| F-14 | US-066, US-067, US-133 | IMP-045, IMP-105 |
| F-15 | US-069, US-070, US-071, US-133, US-134, US-135 | IMP-046, IMP-105, IMP-106 |
| F-16 | US-073, US-074 | IMP-047.a |
| F-17 | US-067, US-076, US-077, US-078, US-151 | IMP-018.a, IMP-045, IMP-209 |
| F-18 | US-080, US-081, US-082, US-083, US-084, US-085, US-086, US-089, US-094, US-122 | IMP-037.a, IMP-037.b, IMP-038.a, IMP-038.b, IMP-039, IMP-041, IMP-042, IMP-043, IMP-044.a |
| F-19 | US-052, US-089, US-090, US-091, US-092, US-093, US-136, US-137 | IMP-040.a, IMP-040.b, IMP-043, IMP-104 |
| F-20 | US-138, US-139 | IMP-103 |
| F-21 | US-095, US-096, US-097, US-152, US-164 | IMP-048, IMP-201 |
| F-22 | US-153, US-165 | IMP-202 |
| F-23 | US-140 | IMP-107 |
| F-24 | US-154 | IMP-205 |
| F-25 | US-098, US-099, US-100 | IMP-050, IMP-051.a, IMP-051.b, IMP-052 |
| F-26 | US-015, US-102, US-103, US-104, US-155 | IMP-018.a, IMP-024.a, IMP-024.b, IMP-204 |
| F-27 | US-029, US-064, US-106, US-107, US-108, US-109, US-110 | IMP-023.b, IMP-049.b, IMP-053.a, IMP-053.b, IMP-054.b, IMP-055 |
| F-28 | US-041, US-051, US-112, US-113, US-114 | IMP-027.a, IMP-028, IMP-029.a, IMP-029.b, IMP-035.b, IMP-108 |
| F-29 | US-156 | IMP-205 |
| F-30 | US-157 | IMP-203 |
| F-31 | US-158 | IMP-207 |
| F-32 | US-116, US-117, US-170 | IMP-031, IMP-032, IMP-301 |
| F-33 | US-159 | IMP-205 |
| F-34 | US-150, US-160 | IMP-206 |
| F-35 | US-171 | IMP-302 |
| F-36 | US-172 | IMP-303 |
| F-37 | US-173 | IMP-304 |
| F-38 | US-161 | IMP-203 |
| F-39 | US-162 | IMP-208 |
| F-40 | — | **none (deferred, D-01)** |
| F-41 | US-174 | IMP-305 |
| F-42 | US-109, US-119 | IMP-054.a, IMP-054.b |
| F-43 | US-163 | IMP-208 |
| F-44 | US-175 | IMP-306 |
| F-45 | US-176 | IMP-307 |
| F-46 | US-177 | IMP-308 |
| F-47 | US-178 | IMP-309 |

### Stories → tasks

| Story | Phase | Tasks |
|---|---|---|
| US-001 | P1 | IMP-012.a |
| US-002 | P1 | IMP-012.b |
| US-003 | P1 | IMP-013 |
| US-004 | P1 | IMP-014.a |
| US-005 | P1 | IMP-015 |
| US-006 | P1 | IMP-016.a, IMP-016.b |
| US-007 | P1 | IMP-014.b |
| US-010 | P1 | IMP-018.a, IMP-018.b |
| US-011 | P1 | IMP-018.a |
| US-012 | P1 | IMP-018.a, IMP-022.a |
| US-013 | P1 | IMP-019, IMP-051.a |
| US-014 | P1 | IMP-022.a |
| US-015 | P1 | IMP-018.a, IMP-024.a |
| US-016 | P1 | IMP-019, IMP-020 |
| US-017 | P1 | IMP-019, IMP-022.b |
| US-018 | P1 | IMP-019 |
| US-020 | P1 | IMP-018.a, IMP-021 |
| US-021 | P1 | IMP-021 |
| US-022 | P1 | IMP-022.a |
| US-024 | P1 | IMP-035.c |
| US-025 | P1 | IMP-022.b, IMP-035.a |
| US-027 | P1 | IMP-023.a, IMP-023.d |
| US-028 | P1 | IMP-023.b, IMP-023.c |
| US-029 | P1 | IMP-023.b, IMP-055 |
| US-032 | P1 | IMP-025 |
| US-033 | P1 | IMP-025 |
| US-034 | P1 | IMP-025 |
| US-035 | P1 | IMP-030 |
| US-037 | P1 | IMP-026.a |
| US-038 | P1 | IMP-026.a, IMP-026.b |
| US-039 | P1 | IMP-026.b, IMP-027.a, IMP-027.b |
| US-040 | P1 | IMP-027.b |
| US-041 | P1 | IMP-027.a, IMP-028, IMP-035.b |
| US-042 | P1 | IMP-027.c |
| US-044 | P1 | IMP-034 |
| US-045 | P1 | IMP-035.a |
| US-046 | P1 | IMP-035.a |
| US-047 | P1 | IMP-035.b |
| US-050 | P1 | IMP-033.a, IMP-035.a |
| US-051 | P1 | IMP-029.b |
| US-052 | P1 | IMP-040.b |
| US-054 | P1 | IMP-035.b |
| US-055 | P1 | IMP-036 |
| US-057 | P1 | IMP-044.a |
| US-058 | P1 | IMP-044.b |
| US-059 | P1 | IMP-044.a |
| US-060 | P1 | IMP-044.b |
| US-062 | P1 | IMP-049.b |
| US-063 | P1 | IMP-049.b |
| US-064 | P1 | IMP-049.b |
| US-066 | P1 | IMP-045 |
| US-067 | P1 | IMP-045 |
| US-069 | P1 | IMP-046 |
| US-070 | P1 | IMP-046 |
| US-071 | P1 | IMP-046 |
| US-073 | P1 | IMP-047.a |
| US-074 | P1 | IMP-047.a |
| US-076 | P1 | IMP-018.a |
| US-077 | P1 | IMP-018.a |
| US-078 | P1 | IMP-018.a |
| US-080 | P1 | IMP-037.a |
| US-081 | P1 | IMP-038.a |
| US-082 | P1 | IMP-038.b |
| US-083 | P1 | IMP-039 |
| US-084 | P1 | IMP-039 |
| US-085 | P1 | IMP-038.a |
| US-086 | P1 | IMP-042 |
| US-087 | P1 | IMP-033.a |
| US-088 | P1 | IMP-033.b |
| US-089 | P1 | IMP-043 |
| US-090 | P1 | IMP-040.a |
| US-091 | P1 | IMP-040.b |
| US-092 | P1 | IMP-040.a |
| US-093 | P1 | IMP-040.b |
| US-094 | P1 | IMP-041, IMP-044.a |
| US-095 | P1 | IMP-048 |
| US-096 | P1 | IMP-048 |
| US-097 | P1 | IMP-048 |
| US-098 | P1 | IMP-050, IMP-052 |
| US-099 | P1 | IMP-051.a, IMP-052 |
| US-100 | P1 | IMP-051.b |
| US-102 | P1 | IMP-024.a |
| US-103 | P1 | IMP-024.a |
| US-104 | P1 | IMP-024.b |
| US-106 | P1 | IMP-053.a |
| US-107 | P1 | IMP-053.a |
| US-108 | P1 | IMP-053.b |
| US-109 | P1 | IMP-054.b |
| US-110 | P1 | IMP-054.b |
| US-112 | P1 | IMP-029.a |
| US-113 | P1 | IMP-029.b |
| US-114 | P1 | IMP-028 |
| US-116 | P1 | IMP-031 |
| US-117 | P1 | IMP-032 |
| US-119 | P1 | IMP-054.a, IMP-054.b |
| US-120 | P1 | IMP-030 |
| US-122 | P1 | IMP-037.b |
| US-130 | P2 | IMP-101 |
| US-131 | P2 | IMP-101 |
| US-132 | P2 | IMP-102 |
| US-133 | P2 | IMP-105 |
| US-134 | P2 | IMP-106 |
| US-135 | P2 | IMP-106 |
| US-136 | P2 | IMP-104 |
| US-137 | P2 | IMP-104 |
| US-138 | P2 | IMP-103 |
| US-139 | P2 | IMP-103 |
| US-140 | P2 | IMP-107 |
| US-150 | P3 | IMP-206 |
| US-151 | P3 | IMP-209 |
| US-152 | P3 | IMP-201 |
| US-153 | P3 | IMP-202 |
| US-154 | P3 | IMP-205 |
| US-155 | P3 | IMP-204 |
| US-156 | P3 | IMP-205 |
| US-157 | P3 | IMP-203 |
| US-158 | P3 | IMP-207 |
| US-159 | P3 | IMP-205 |
| US-160 | P3 | IMP-206 |
| US-161 | P3 | IMP-203 |
| US-162 | P3 | IMP-208 |
| US-163 | P3 | IMP-208 |
| US-164 | P3 | IMP-201 |
| US-165 | P3 | IMP-202 |
| US-170 | P4 | IMP-301 |
| US-171 | P4 | IMP-302 |
| US-172 | P4 | IMP-303 |
| US-173 | P4 | IMP-304 |
| US-174 | P4 | IMP-305 |
| US-175 | P4 | IMP-306 |
| US-176 | P4 | IMP-307 |
| US-177 | P4 | IMP-308 |
| US-178 | P4 | IMP-309 |
