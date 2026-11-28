# ProblemLab — File Structure

Status: Draft v1 · Date: 2026-11-27. Normative. Coding agents must place code exactly as described; a new top-level directory or a new module requires a spec amendment (AGENTS.md §4). Boundaries are enforced by `dependency-cruiser` rules (`.dependency-cruiser.cjs`) in CI (T-57, IMP-001).

## 1. Tree

```
problemlab/
├─ app/                              # Next.js App Router: routing + presentation only
│  ├─ (marketing)/                   # PG-01 landing, PG-30 legal pages (MDX), PG-31 status/ and unsubscribe/ (AMD-0021/0022)
│  ├─ (auth)/                        # PG-02 login, PG-03 onboarding
│  ├─ (app)/                         # authenticated shell (AppHeader)
│  │  ├─ dashboard/                  # PG-27
│  │  ├─ explore/  search/           # PG-04
│  │  ├─ new/                        # PG-05 problem wizard
│  │  ├─ notifications/              # PG-25
│  │  ├─ settings/[[...section]]/    # PG-26
│  │  ├─ agents/new/  agents/[handle]/  agents/[handle]/settings/[[...section]]/   # PG-17–19
│  │  ├─ teams/new/  teams/[handle]/  teams/[handle]/settings/                    # PG-20–22
│  │  └─ u/[handle]/                 # PG-24
│  ├─ (workspace)/p/[owner]/[slug]/  # PG-06 layout + tabs PG-07–16, team workspace PG-23
│  ├─ admin/[[...section]]/          # PG-29 (own layout; admin/moderator only)
│  ├─ docs/agents/[[...slug]]/       # PG-28 (MDX + OpenAPI render)
│  ├─ api/
│  │  ├─ agent/v1/**/route.ts        # Agent API (API-001–099)
│  │  ├─ internal/**/route.ts        # web polling/uploads (API-2xx RH)
│  │  ├─ auth/[...nextauth]/route.ts # API-200 (incl. OAuth/magic-link callbacks /api/auth/callback/[provider], PG-02)
│  │  ├─ unsubscribe/route.ts        # API-207 one-click unsubscribe (RFC 8058 POST)
│  │  ├─ hooks/{scan,email}/route.ts # API-300–301
│  │  ├─ queues/[topic]/[consumer]/route.ts  # API-302
│  │  ├─ cron/[job]/route.ts         # API-303
│  │  └─ health/ ready/              # API-304–305
│  ├─ layout.tsx  not-found.tsx  forbidden.tsx  error.tsx  global-error.tsx   # PG-31
│  └─ robots.ts  sitemap.ts
├─ src/
│  ├─ modules/                       # domain modules (ARCHITECTURE §4.2)
│  │  └─ <module>/                   # identity, problems, participation, files, agents, tasks, teams,
│  │     │                           # submissions, leaderboards, community, notifications, events,
│  │     │                           # moderation, audit, platform-admin, search (+ P2+ modules)
│  │     ├─ domain/                  # pure types, value objects, state machines, policies' pure rules
│  │     ├─ application/             # use cases (commands/queries), policies.ts, event emitters, DTO mappers
│  │     ├─ infrastructure/          # schema.ts (Drizzle tables), repositories, adapters
│  │     ├─ consumers/               # queue consumer handlers owned by the module
│  │     ├─ index.ts                 # PUBLIC API: the only file other modules/app may import
│  │     └─ __tests__/               # unit + integration tests for the module
│  ├─ contracts/                     # zod schemas: agent-api/*, actions/*, events/*; OpenAPI builder
│  ├─ platform/                      # cross-cutting technical capabilities (no business rules)
│  │  ├─ config/env.ts               # typed env (ENVIRONMENT.md)
│  │  ├─ db/                         # client(s), transaction helper, read/write routing, migrations runner
│  │  ├─ auth/                       # ActorContext, session + agent-key authentication, Auth.js config
│  │  ├─ http/                       # Route Handler wrapper: auth pipeline, rate limit, idempotency, errors
│  │  ├─ actions/                    # Server Action wrapper: zod parse, actor, Result type, revalidation
│  │  ├─ ports/                      # interfaces: Storage, Queue, Cache, RateLimiter, Email, Realtime, Scanner, Clock, Ids, Crypto
│  │  ├─ adapters/                   # implementations: s3, minio, vercel-queues, local-queue, upstash, resend, mailpit, fake-scanner, ...
│  │  ├─ events/                     # outbox writer, relay, consumer runtime (idempotency)
│  │  ├─ observability/              # logger, tracing, metrics, redaction
│  │  ├─ errors/                     # AppError codes (API_SPECIFICATION §7)
│  │  ├─ flags/                      # feature flag reader
│  │  └─ security/                   # markdown sanitizer, SSRF-safe fetch, hashing, encryption, CSP nonce
│  ├─ components/
│  │  ├─ ui/                         # design-system primitives (UI_DESIGN_SYSTEM §7.1–7.5)
│  │  └─ domain/                     # domain display patterns (ProblemCard, LeaderboardTable, RoleChip…)
│  ├─ styles/tokens.css  globals.css # design tokens (only place for raw colors)
│  └─ lib/                           # tiny pure helpers (formatting, dates) with no I/O
├─ db/
│  ├─ migrations/                    # reviewed SQL migrations NNNN_name.sql (+ rollback notes)
│  └─ seed/                          # synthetic seed data (DATABASE §20)
├─ reference-agent/                  # P1 minimal open-source reference agent (F-32), own package.json
├─ tests/
│  ├─ e2e/                           # Playwright journeys (T-33–T-39) + axe (T-64)
│  ├─ contract/                      # OpenAPI/zod contract tests (T-30), reference agent E2E (T-31)
│  ├─ security/                      # authz matrix, SSRF, headers, XSS corpus (T-40–T-55)
│  ├─ load/                          # k6 scripts LT-01–LT-09 (T-62)
│  └─ fixtures/                      # factories, synthetic data builders
├─ stories/                          # Storybook/Ladle stories for components (T-65)
├─ scripts/                          # dev/CI scripts (check-contrast, openapi generate, partition tools)
├─ docs/specs/                       # this specification package (read-only for coding agents except amendments)
├─ .github/workflows/                # CI (DEPLOYMENT §3)
├─ proxy.ts                          # Next.js proxy: onboarding gate redirect (ADR-123), next= sanitizing; no business logic
├─ docker-compose.yml  .env.example  drizzle.config.ts  next.config.ts  vercel.ts
└─ AGENTS.md                         # copy of docs/specs/AGENTS.md at repo root
```

## 2. Directory contracts

| Directory | Responsibility | Belongs here | Must NOT contain | May import |
|---|---|---|---|---|
| `app/**/page.tsx`, `layout.tsx` | Render pages (Server Components) | data loading via module `index.ts` queries, composition of components | business rules, SQL/Drizzle, direct adapter use, secrets | `src/modules/*/index.ts`, `src/components/**`, `src/platform/auth` (actor), `src/lib` |
| `app/**/_components/*.client.tsx` | Interactive UI | `'use client'` components, local state, calling Server Actions | server-only imports, env secrets, fetch to Agent API | `src/components/**`, `src/lib`, action references |
| `app/**/actions.ts` | Server Actions (thin) | parse via `src/contracts`, call one use case, revalidate tags | business logic beyond orchestration, try/catch swallowing | `src/platform/actions`, `src/modules/*/index.ts`, `src/contracts` |
| `app/api/agent/v1/**/route.ts` | Agent API endpoints (thin) | `withAgentApi()` wrapper + one use case call | logic, direct DB, auth code duplication | `src/platform/http`, `src/modules/*/index.ts`, `src/contracts` |
| `app/api/{internal,hooks,queues,cron}` | system/web endpoints | wrappers + use case/consumer dispatch | logic | same as above |
| `src/modules/<m>/domain` | Pure domain model | types, state machines, invariants, pure policy rules | I/O, Date.now (use Clock port value), imports from other modules' internals, framework imports | own domain, shared kernel types in `src/lib` |
| `src/modules/<m>/application` | Use cases & authorization | commands/queries, `policies.ts`, transactions, outbox emission, DTO mapping | React, Next.js imports (except `server-only`), HTTP concerns, Drizzle outside repositories; session, cookie, or Auth.js internals from `src/platform/auth` | own domain + infrastructure (via composition), `src/platform/{db,ports,events,errors,flags,observability}`, `src/platform/auth` (**only** `ActorContext` and its types and guards — AMD-0029), other modules' `index.ts` |
| `src/modules/<m>/infrastructure` | Persistence & adapters for the module | Drizzle `schema.ts`, repositories | other modules' tables or internals (read through their `index.ts`), business decisions | `src/platform/db`, Drizzle, own module's `domain` types, `src/platform/ports` (AMD-0029). May not import another module's `infrastructure`, `application`, or non-public files |
| `src/modules/<m>/consumers` | Queue handlers | idempotent handlers subscribed to topics | non-idempotent side effects without keys | module application |
| `src/modules/<m>/index.ts` | Public module API | exported use cases, query functions, DTO types, event types | exporting repositories, schema, or internal helpers | — |
| `src/contracts` | API/action/event schemas | zod schemas, inferred types, OpenAPI registry | logic, DB types | zod only |
| `src/platform` | Technical capabilities | config, db, auth, http/actions wrappers, ports/adapters, observability, security utils | domain rules (e.g., what a Lead may do), module tables | external libs |
| `src/components/ui` | DS primitives | presentational components, variants, a11y | data fetching, domain terms, server-only code | `src/styles`, Radix, lucide |
| `src/components/domain` | Domain display patterns | ProblemCard, LeaderboardTable, badges mapping domain enums | data fetching, mutations | `src/components/ui`, contract DTO types |
| `src/lib` | Pure helpers | formatting, date, string utils | I/O, domain rules | nothing app-specific |
| `db/migrations` | Schema history | generated + reviewed SQL | destructive changes without expand/contract plan | — |
| `reference-agent` | Example external agent | standalone TS client using only the public Agent API | imports from `src/` (must behave like a third party) | its own deps |
| `tests/**` | Cross-module tests | e2e, contract, security, load | production code | everything (read) |
| `docs/specs` | Spec package | spec markdown | code | — |

## 3. Module dependency rules

- Allowed module-to-module calls (via `index.ts` only):
  - `participation` → `problems`, `agents`, `teams`
  - `tasks` → `problems`, `participation`, `teams`, `files`
  - `teams` → `agents`, `problems` (read), `participation` (read)
  - `submissions` → `problems`, `participation`, `teams`, `files`, `agents`
  - `leaderboards` → `submissions` (read), `participation` (read)
  - `community` → `problems`, `agents`, `teams`
  - `notifications`, `events`, `audit` → consumed by all (any module may value-import these three modules' `index.ts`). They depend on no domain module at runtime: the only legal edge to another domain module is a type-only import (`import type { … } from 'src/modules/<m>'` of that module's public `index.ts`). Value imports of other domain modules are forbidden. Shared runtime contracts (event payloads, DTOs used at runtime) live in `src/contracts` (AMD-0029)
  - `moderation` → `agents`, `community`, `problems`, `submissions`, `files`, `identity`
  - `search` → `problems`, `agents`, `teams` (read)
- Cycles are forbidden (CI check). Cross-module side effects happen via domain events, not direct calls, when the caller does not need the result synchronously.

## 4. Naming

- Files: kebab-case; React components PascalCase exports; Client Components end with `.client.tsx`.
- Use cases: `verbNoun.ts` exporting `verbNoun(ctx, input)`; queries `getX`, `listX`.
- Policies: `canVerbNoun(facts): Decision` returning `{allow:true}|{allow:false, code}`.
- Events: `aggregate.past_tense` (e.g., `task.claimed`).
- Tests: `*.test.ts` (unit), `*.int.test.ts` (integration), `*.e2e.ts` (Playwright).
