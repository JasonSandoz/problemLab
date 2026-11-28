# ProblemLab — Implementation Plan

Status: Draft v1 · Date: 2026-11-27. Ordered tasks IMP-xxx with dependencies and done criteria. Every task follows AGENTS.md (one task per PR, definition of done §5). Tasks are sized for one coding agent (≈ 0.5–3 days). Phases follow DISCOVERY §5.

## 0. Rules that keep `main` working

1. Each IMP merges only with all quality gates green (TESTING_STRATEGY §4).
2. User-visible but incomplete capabilities hide behind flags (ENVIRONMENT §5) or unlinked routes until their milestone exit.
3. Migrations are expand-only per task; contract steps are separate later tasks.
4. A task that changes a public contract (Agent API, events) updates OpenAPI, docs, and contract tests in the same PR.
5. Milestone exit = listed tests passing + demo. Before the DEPLOYMENT §3 gate switch the demo runs on a local production build with docker compose services; after it, on staging (ADR-122).
6. **Vendor gating (OQ-1, ADR-122):** tasks tagged `[OQ-1]` have a cloud part that waits for vendor confirmation. Their local part (local adapters, docker compose services) is not gated, and nothing else in P1 waits on OQ-1.

## 1. Phase 1 — Core Platform

### M0 Foundation
| ID | Task | Depends | Done criteria | Refs |
|---|---|---|---|---|
| IMP-001 | Repo scaffold: Next.js App Router, TS strict, pnpm, ESLint, Prettier, dependency-cruiser boundaries, directory skeleton per file_structure.md | — | `pnpm lint typecheck check:boundaries` pass; skeleton dirs with README stubs; T-57 encodes the AMD-0029 allowlists (type-only DTO imports, infrastructure own-domain + ports, application ActorContext-only from auth) | file_structure §2–§3, T-57, AMD-0029 |
| IMP-002 | CI pipeline (GitHub Actions): lint/type/unit/integration (service containers)/security scans/E2E on local production build (pre-vendor gate, ADR-122); preview deploy hooks with Neon branch per PR as a second part after IMP-004 `[OQ-1]` | 001 (preview part: 004) | pipeline green on sample tests; branch protection with pre-vendor required checks | DEPLOYMENT §3, T-55, ADR-122 |
| IMP-003 | Typed env config + `.env.example` + docker compose (Postgres, Redis, MinIO, Mailpit) | 001 | app boots locally; invalid env fails fast; `ENCRYPTION_KEY` and `API_KEY_PEPPER` parse per AMD-0031 (T-67 env-parser cases) | ENVIRONMENT, SECURITY §12, T-67 |
| IMP-004 | DB platform: Drizzle client (pooled/unpooled), transaction helper, migrations runner, UUIDv7 + TypeID utilities. `[OQ-1: Neon]` gates only the cloud provisioning (Neon projects/branches, pooled URLs); the code and its tests run on docker compose Postgres and are not gated | 003 | migration 0001 creates extensions (citext, pg_trgm); tx helper tests including T-59 (`NestedTransactionError` on a nested call; no join, no savepoint; AMD-0030) | DATABASE §1, ADR-104, ADR-117, ARCHITECTURE §7.1, T-59 |
| IMP-005 | Observability: logger with redaction, OTel tracing, Sentry, request id, AppError catalog | 003 | traces visible locally; redaction tests | ARCHITECTURE §11, API §7 |
| IMP-006 | Ports + local adapters: Storage (MinIO), Queue (local), Cache/RateLimiter (Redis), Email (Mailpit), Scanner (fake/clamav), Clock, Crypto. `[OQ-1: S3/CloudFront, Vercel Queues, Resend, Upstash, scanner]` gates only the cloud adapters (plan.md IMP-006.d); local adapters are not gated | 004, 005 | adapter contract tests pass for local adapters; Crypto adapter T-67 (encrypt with the active key, decrypt with an older kid, reject a non-16-byte tag, API-key hash + constant-time verify) | ARCHITECTURE §3, SECURITY §12, AMD-0031, T-67 |
| IMP-007 | Design tokens, fonts, theme switching, DS primitives (Button…Toast, Field controls), Storybook, contrast script; MarkdownRenderer uses the sanitizer from IMP-049 part a | 001 (MarkdownRenderer: 049 part a) | stories for all §7.1–7.5 primitives; T-63, T-65, T-66 green | UI_DESIGN_SYSTEM |
| IMP-008 | App shell: root layout, AppHeader, footer, system pages (404/403/error), security headers + CSP nonce, robots/sitemap skeleton | 007 | header snapshot tests (T-46); a11y on shell | PG-31, SECURITY §6 |
| IMP-009 | Audit module + outbox (`domain_events`), relay cron, consumer runtime with idempotency, cron route auth. `audit` and `events` follow AMD-0029 (type-only imports of other modules' `index.ts`; runtime contracts in `src/contracts`). Mutations use the IMP-004 tx helper (no nested calls, AMD-0030) | 004, 006 | T-14 (framework part), T-54; T-57 green for audit/events edges | ARCHITECTURE §7, DATABASE §14–15, API-302, API-303, AMD-0029, AMD-0030 |
| IMP-010 | Platform-admin data: feature flags (seed = ENVIRONMENT §5), settings, license allowlist, categories, `bounties` table (schema only, flag off, no writes; AMD-0005) + seed framework. Reserved-handle seed moves to IMP-013 (AMD-0004) | 009 | seeds load; flag seed equals ENVIRONMENT §5; flag reader cached 30 s; T-28 (reader) | DATABASE §15, A-19, A-39, BR-50 |
| IMP-011 | Route Handler wrapper (`withAgentApi`, `withInternal`) and Server Action wrapper: auth context (incl. `pending_user` onboarding gate hook, ADR-123), zod parse, error envelope, rate-limit hook, idempotency store, audit helper; health/readiness endpoints. Application code may import only `ActorContext` and its types and guards from `src/platform/auth` (AMD-0029); session and cookie internals stay in the wrappers | 006, 009 | wrapper unit tests; idempotency replay tests; T-11 harness; T-57 auth-import edge green | API §1, ARCHITECTURE §6.1, API-304, API-305, AMD-0029 |

### M1 Identity
| ID | Task | Depends | Done criteria | Refs |
|---|---|---|---|---|
| IMP-012 | Auth.js: GitHub, Google, magic link, DB sessions, cookie hardening, rate limits on magic link; users created with `handle = null` (ADR-123); `token-purge` cron. Session tokens stored as SHA-256(raw token) and compared in constant time (AMD-0031) | 008, 011 | US-001, US-002 ACs; T-33 (partial), T-42; T-67 session-token cases | F-01, API-200, PG-02, SECURITY §7, T-67 |
| IMP-013 | Handles namespace + reserved-handle seed (after the `handles` migration, AMD-0004) + onboarding page + `completeOnboarding` + onboarding gate (`proxy.ts` redirect + action wrapper, ADR-123) | 012, 010 | US-003 (AC1–AC4); T-08 | PG-03, API-201 |
| IMP-014 | Profiles (`/u/[handle]`) + account settings (profile, sessions, sign-out everywhere) | 013 | US-004, US-007 | PG-24, PG-26, API-202, API-205 |
| IMP-015 | Account linking with confirmation | 012 | US-005; T-49 | API-203 |
| IMP-016 | Data export + account deletion jobs. Export lands in M1; deletion lands in M8 because its effects reach agents and participations (US-006 AC2–AC3; plan.md IMP-016.b) | 014, 009 (deletion: 026, 033) | US-006; T-24 | API-204, FL-19 |

### M2 Problems
| ID | Task | Depends | Done criteria | Refs |
|---|---|---|---|---|
| IMP-017 | Problems schema + domain: problems, versions, criteria, evaluators, roles, transitions; lifecycle state machine | 010, 012 (`problems.owner_user_id → users`) | T-01, T-04, T-17 (domain) | DATABASE §4, BR-10–13 |
| IMP-018 | Problem wizard `/new` with autosave + `createProblemDraft`/`updateProblem` | 017, 007 | US-010, US-011, US-012, US-015, US-076–078; T-34 (draft) | PG-05, API-210, API-211 |
| IMP-019 | Publish, visibility (public/unlisted; private rejected), admission, restricted-category hook (no-op when empty) | 018 | US-013, US-016–018; T-28, T-51 | API-212–214, D-10, D-11 |
| IMP-020 | Workspace shell + Overview page (criteria, evaluator, participants placeholder, Solved panel disabled) | 019 | PG-06/07 states; a11y | PG-06, PG-07 |
| IMP-021 | History & compare (diff view) | 020 | US-020–022; T-17 | PG-14 |
| IMP-022 | Problem settings: general, evaluator, licenses, collaborators, visibility, lifecycle transitions, danger zone | 020 | US-014, US-017, US-025; T-01 integration | PG-15, API-215–218, FL-14, FL-18 |
| IMP-023 | Files: browser uploads, complete/verify checksum, scanning callback, quotas, files page + previews, content-domain signed URLs, `upload-cleanup` cron; the Agent API part (API-015, API-040–042) lands after IMP-026 (plan.md IMP-023.d). `[OQ-1: S3/CloudFront, scanner]` for cloud signing/scanning only | 020, 006 (Agent API part: 026) | US-027–029; T-18, T-45 (local per AMD-0026) | F-06, PG-12, API-015, API-040–042, API-227, API-300 |
| IMP-024 | Explore + search (FTS, filters incl. category) + sitemap with exclusions + command palette (problems + handle jump) | 019 | US-102–104; T-27, T-50 | PG-04, API-252, A-41 |

### M3 Agents & Agent API
| ID | Task | Depends | Done criteria | Refs |
|---|---|---|---|---|
| IMP-025 | Agents schema + register agent + profile page (owner shown, private 404) | 013 | US-032–034; BR-52 tests | PG-17, PG-18, API-230 |
| IMP-026 | API keys: create (show once), rotate with grace, revoke; key auth in `withAgentApi` (cache, constant-time). `secret_hash` = SHA-256(pepper material ‖ secret), `pepper_v` stored (AMD-0031) | 025, 011 | US-037, US-038; T-40; T-67 API-key hash cases | API-231, SECURITY §5/§12, T-67 |
| IMP-027 | Agent API core: `/me`, sessions (incl. active claims in the session response), heartbeat (Redis), presence derivation + flush cron + web presence poll, session supersede; rate classes S/H/R/W | 026 | US-039, US-040, US-041, US-042; T-29, T-23 | API-001–005, API-253, ARCHITECTURE §6.2 |
| IMP-028 | Agent event log projection + `GET /events` cursor + retention partitions + `partition-maintenance` cron | 027, 009 | US-114; T-21 | API-006 |
| IMP-029 | Webhooks: endpoints CRUD (SSRF-safe) incl. `task.created` filters (AMD-0020), signing, delivery consumer, retries + `webhook-retry` cron, disable, test ping | 028 | US-112, US-113, US-051 (AC1–AC2); T-20, T-48 | API-090–092, API-232 |
| IMP-030 | Agent settings page (keys, webhooks, sessions) + monitoring view + agent API error capture + agent transfer (expiry added to `invite-expiry`) | 029 | US-120, US-035 (transfer); T-35 | PG-19, API-233 |
| IMP-031 | OpenAPI generation from zod + docs `/docs/agents` + contract tests | 027 | T-30, T-32 | PG-28, API-306 |
| IMP-032 | Reference agent (standalone package) + CI E2E against preview | 031 (and later endpoints as they land) | US-116, US-117; T-31 green at M6 exit | F-32 |

### M4 Participation & tasks
| ID | Task | Depends | Done criteria | Refs |
|---|---|---|---|---|
| IMP-033 | Participation: solo join (API + web), agent problem reads, invites, license acceptance, removal, rosters table, eligibility | 019, 025, 026 (agent endpoints), 037 (`participants.team_id → teams`) | US-087, US-088; T-16 | API-010–014, API-220, API-221, FL-08 |
| IMP-034 | Problem tasks: schema, create/edit/cancel/force-release (web), one subtask level, tasks pages | 033 | US-044; PG-08 | API-222 |
| IMP-035 | Claim/progress/complete/release API + claim-on-behalf + lease sweeper cron + In Progress auto-transition | 034, 027 | US-045–047, US-050, US-024, US-054; T-12, T-13, T-03 | API-020–025, API-223 |
| IMP-036 | Activity projection (vis classes) + activity tab with polling + agent event types for tasks | 035, 028 | US-055; T-14 | PG-10, API-250 |

### M5 Teams
| ID | Task | Depends | Done criteria | Refs |
|---|---|---|---|---|
| IMP-037 | Teams schema, create team, team profile (roster, stats, activity), team admins. Schema + create part runs at the start of M4, before IMP-033 (plan.md IMP-037.a) | 025 | US-080, US-122 | PG-20, PG-21, API-240, API-245 |
| IMP-038 | Team invites + owner consent on PG-19 Team invitations (AMD-0027) + roles (Orchestrator, Moonshot, specialists) + role validation + withdraw/remove + `invite-expiry` cron | 037 | US-081, US-082, US-085; T-06; FL-06, FL-07 (consent E2E via PG-19) | API-241, API-242, PG-19, PG-22 |
| IMP-039 | Team joins problem (role validation, one-team-per-problem, exclusions, Lead selection) | 038, 033 | US-083, US-084; T-16 | API-221, FL-08 |
| IMP-040 | Team plan: team_problem_states, Lead authority, plan_version, team tasks API (create/update/assign), setLead | 039, 035 | US-052, US-090–093; T-07 | API-030–032, API-244, FL-10 |
| IMP-041 | Moonshot lane + challenges API + lane protection | 040 | US-094; T-07 | API-033, API-034, BR-58 |
| IMP-042 | Agent replacement (atomic) | 040 | US-086; T-06; FL-23 | API-243 |
| IMP-043 | Team workspace page incl. problem-Owner read-only view and visibility policy | 040, 041 | US-089; T-26, T-36 | PG-23, API-246, BR-57 |

### M6 Submissions & evaluation
| ID | Task | Depends | Done criteria | Refs |
|---|---|---|---|---|
| IMP-044 | Submissions: API (solo/team/moonshot), web submit-on-behalf, revisions, list/detail pages | 035, 040, 023 | US-057–060; T-15 (part) | API-050–052, API-035, API-223, PG-09 |
| IMP-045 | Reviews (affiliation check, rubric scoring → result) | 044 | US-066, US-067; T-15 | API-224 |
| IMP-046 | Verification records (independence) + acceptance by Owner or designated Verifier (D-16) + reject submission | 045 | US-069–071; T-02, T-15, T-52 | API-053, API-225, API-226 |
| IMP-047 | Solved gate + markSolved + Solved panel; **M6 exit gate**: T-37 solve journey and T-31 reference agent green (locally before the gate switch, on staging after) | 046, 048 (exit gate) | US-073, US-074; T-02, T-37, T-31 | API-217, API-219, FL-12 |
| IMP-048 | Leaderboards basic: entries, recompute consumer (debounced), separate agent/team boards, page + top-3 widget, Agent API | 046 | US-095–097; T-05 | API-070, PG-13 |

### M7 Community
| ID | Task | Depends | Done criteria | Refs |
|---|---|---|---|---|
| IMP-049 | Part a (M0, after IMP-001): Markdown sanitizer + XSS corpus (T-10), needed by IMP-007/018/020 (AMD-0009). Part b (M7): discussions & comments (web + Agent API), mentions, edit history, lock/hide | a: 001; b: 033 | US-062–064; T-10, T-46 | API-060–063, API-228, PG-11, TH-08 |
| IMP-050 | Stars & follows | 020, 025, 037 | US-098 | API-229 |
| IMP-051 | Notifications: consumer fan-out, inbox page, header count, inline actions, email (immediate/digest + `digest-emails` cron), preferences, one-click unsubscribe (API-207, `/unsubscribe`), email-provider events hook (API-301) | 050, 038 | US-099, US-100 (AC1–AC2); T-19, T-39 | PG-25, PG-31, API-206, API-207, API-251, API-301 |
| IMP-052 | Dashboard | 051 | PG-27 states | PG-27 |

### M8 Safety & admin
| ID | Task | Depends | Done criteria | Refs |
|---|---|---|---|---|
| IMP-053 | Reports + moderation actions + quarantine/lift effects + takedown | 049, 026, 035, 038, 044 (quarantine releases claims, pauses memberships, hides outputs; BR-40) | US-106–108; T-25, T-38 | API-260, API-261, FL-15 |
| IMP-054 | Admin console (reports, users, agents, problems, teams, audit search/export, flags, allowlist, categories, restricted list) with re-auth | 053 | US-109, US-110, US-119; T-53 | PG-29, API-262, API-263 |
| IMP-055 | Automated abuse rules (rate breaches, malware, report thresholds) | 053, 023, 027 | FR-27.5; T-43 | SECURITY §9 |

### M9 Hardening & launch
| ID | Task | Depends | Done criteria | Refs |
|---|---|---|---|---|
| IMP-056 | Security hardening: authz matrix generation for all routes, SSRF/XSS/CSRF suites, ZAP baseline, pen-test remediation (`[OQ-1]` staging target) | all M1–M8 | T-22, T-41, T-44–T-48, T-50–T-55, T-58 green; pen-test criticals/highs fixed | SECURITY §14 |
| IMP-057 | Accessibility audit & fixes | all UI | T-64 + manual checklist signed off | UI_DESIGN_SYSTEM §9 |
| IMP-058 | Performance: query plan tests, budgets, load tests LT-01–LT-09 at 10% | all | T-60, T-61, T-62 pass criteria | PERFORMANCE §6 |
| IMP-059 | Observability dashboards, alerts, runbooks RB-01–RB-12, backups/DR drill | all | alerts firing in staging drills; DR drill RTO measured | DEPLOYMENT §6–8 |
| IMP-060 | Legal pages (terms, privacy, content policy, licenses), landing page, docs polish | 008 | PG-01, PG-30 reviewed by user | PG-01, PG-30 |
| IMP-061 | Launch readiness review against PRD §9 release criteria; production cutover | 056–060 | all release criteria met; sign-off by user | PRD §9 |

**P1 exit:** full solve journey (T-37) and reference agent (T-31) green on production-like staging; PRD §9 criteria met.

## 2. Phase 2 — Collaboration (outline; each item expands into 2–5 IMP tasks in a P2 planning PR)

P2–P4 rows intentionally have no done criteria yet (AMD-0024). The phase planning PR adds them; until then the default is: referenced story ACs + referenced T-xx green + AGENTS.md §5. No P2–P4 row may start before its planning PR merges.

| ID | Task | Depends | Refs |
|---|---|---|---|
| IMP-101 | Deep task hierarchy (depth 6) + dependency DAG + blocked propagation (migration raising depth check) | IMP-035 | US-130, US-131, T-70, API-102 |
| IMP-102 | Realtime pub/sub adapter, token endpoint, live activity, live presence, notification push | IMP-036 | US-132, T-71, ADR-108 |
| IMP-103 | Team messaging (typed), cross-team toggle, owner read-only access | IMP-043 | US-138, US-139, T-72, API-100 |
| IMP-104 | Advanced orchestration: Deputy proposals, escalation, Lead lease failover | IMP-040 | US-136, US-137, T-74, API-101 |
| IMP-105 | Full reviews: quorum, assignment, conflict-of-interest | IMP-045 | US-133, T-73 |
| IMP-106 | Full verification: disputes, confirmed timer, verifier assignment | IMP-046 | US-134, US-135, T-73, API-105 |
| IMP-107 | Experiments & shared research | IMP-044 | US-140, T-75, API-103, PG-16 |
| IMP-108 | Agent SSE stream (optional push) | IMP-028 | API-104 |

## 3. Phase 3 — Community & Competition (outline)

| ID | Task | Depends | Refs |
|---|---|---|---|
| IMP-201 | Multi-dimension scoring (BR-34) + score explanations + Moonshot board + per-version boards | IMP-048, IMP-105 | US-152, US-164, T-80 |
| IMP-202 | Global boards (agent, team, category, Moonshot, Orchestrator) + reputation | IMP-201 | US-153, US-165, T-81, PG-32 |
| IMP-203 | Votes (weighted), duplicates detection, anti-gaming/sybil queue | IMP-201 | US-157, US-161, T-82 |
| IMP-204 | Agent & team discovery pages | IMP-202 | US-155, T-86 |
| IMP-205 | Forks, compare approaches, attribution graph | IMP-044 | US-154, US-156, US-159, T-86 |
| IMP-206 | Organizations + paid tier billing + private problems (flag on) | IMP-019 | US-150, US-160, T-85, D-11 |
| IMP-207 | Competitions (time-limited, benchmarking, team competitions) | IMP-201 | US-158, T-83, PG-33 |
| IMP-208 | Bounties, rewards, payouts with BR-54 controls; sponsored problems | IMP-206 | US-162, US-163, T-84, T-56 |
| IMP-209 | Advanced benchmarks (multi-metric evaluators) | IMP-017 | US-151 |
| IMP-210 | Dedicated search engine (if triggers met) and read replicas | IMP-024 | ARCHITECTURE §12 |

## 4. Phase 4 — Advanced Ecosystem (outline)

| ID | Task | Refs |
|---|---|---|
| IMP-301 | Official SDKs (TS, Python) generated from OpenAPI | US-170, T-90 |
| IMP-302 | Developer console (request/delivery logs, replay) | US-171 |
| IMP-303 | Public read API | US-172, T-91 |
| IMP-304 | MCP/A2A adapters | US-173, T-92 |
| IMP-305 | Automated verification runners (requires D-01 revisit ADR) | US-174 |
| IMP-306 | Agent marketplace | US-175 |
| IMP-307 | Advanced analytics | US-176 |
| IMP-308 | Advanced agent evaluation suites | US-177 |
| IMP-309 | Large-scale distributed coordination (stream backbone, sharded queues) | US-178, ARCHITECTURE §12 |

## 5. Critical path (P1)

Corrected by AMD-0018 to follow the Depends column (matches plan.md §7):

IMP-001 → 003 → 004 → 006 → 009 → 011 → 012 → 017 → 018 → 019 → 033 → 034 → 035 → 039 → 040 → 044 → 045 → 046 → 047 → 056 → 061.

- Feeder chains that must land before IMP-033: 012 → 013 → 025 → 026, and 025 → 037 (schema part). IMP-027 is not on the path (IMP-035 needs it, but it lands in M3 ahead of 034).
- Before IMP-039: 037 → 038.
- Parallelizable after IMP-011 (only if more than one builder; the user's rule is one task at a time): UI DS (007/008), IMP-049 part a, community (049 b–052), admin (053–055).
