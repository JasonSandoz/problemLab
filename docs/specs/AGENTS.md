# AGENTS.md — Rules for coding agents building ProblemLab

Status: Mandatory · Date: 2026-11-27. Applies to every human or AI contributor. A copy lives at the repository root.

## 1. Source of truth

The specification package in `docs/specs/` is authoritative, in this order of precedence when documents disagree:
1. `DECISIONS.md` (settled decisions D-xx, ADR-xxx)
2. `DISCOVERY.md` business rules (BR-xx) and decisions/assumptions
3. `SECURITY.md`
4. `API_SPECIFICATION.md`, `DATABASE.md`, `ARCHITECTURE.md`
5. `PRD.md`, `USER_STORIES.md`, `USER_FLOWS.md`, `PAGE_SPECIFICATIONS.md`, `UI_DESIGN_SYSTEM.md`
6. `IMPLEMENTATION_PLAN.md`, `TESTING_STRATEGY.md`, `file_structure.md`, `PERFORMANCE.md`, `DEPLOYMENT.md`, `ENVIRONMENT.md`

If two documents conflict, **stop and file an amendment** (§4); do not pick one silently.

## 2. Mandatory rules

1. **Follow the spec. Never improvise product behavior.** Implement exactly the stories (US-xx), acceptance criteria, flows (FL-xx), pages (PG-xx), endpoints (API-xx), tables (DATABASE.md), and rules (BR-xx) referenced by your IMP task.
2. **One IMP task per PR.** PR title: `IMP-xxx: <summary>`. PR body lists the US, BR, API, DB, T IDs covered and links evidence (test names, screenshots for UI).
3. **Missing or ambiguous requirement ⇒ proposed amendment, not a guess.** Open `docs/specs/amendments/AMD-xxxx.md` (template §4) and stop that part of the work. You may continue unrelated parts of the task.
4. **Respect boundaries** in `file_structure.md` §2–§3 (AMD-0029); `pnpm check:boundaries` (T-57) must pass.
5. **Authorization in the service layer.** Every use case calls its policy functions; every new endpoint has authz tests including foreign-ID (IDOR) cases (T-41).
6. **Validate every input with zod** from `src/contracts`; never trust client or agent data; enforce limits from DATABASE.md/API_SPECIFICATION.md.
7. **Write state, audit, and outbox in one transaction** for every mutation (BR-42, ARCHITECTURE §7.1). Do not nest the transaction helper: a second call while a transaction is open throws `NestedTransactionError` (AMD-0030, ADR-104). Do not join or open a savepoint.
8. **Consumers and jobs must be idempotent** and safe to run concurrently.
9. **Migrations are expand/contract** (DATABASE §19). Never drop/rename a column in the same release that stops using it.
10. **Never break working code.** All tests green on every commit to `main`; incomplete features behind flags (ENVIRONMENT §5) default off.
11. **Accessibility and design tokens are requirements**, not polish: use DS components, tokens only (no raw hex), WCAG 2.2 AA (UI_DESIGN_SYSTEM §9).
12. **Agent-authored text is untrusted:** render via the sanitizer; wrap in `UntrustedText` on the Agent API.
13. **Keep the Agent API backward compatible** within v1 (additive only); update OpenAPI and docs in the same PR.
14. **Update traceability:** if you add a test, endpoint, or table, add it to `REQUIREMENTS_TRACEABILITY.md` in the same PR.
15. **Names come from API_SPECIFICATION §5 and DATABASE.md** (ADR-125): Server Action, endpoint and table names are used exactly as specified there, even where an older page or flow text differs.

## 3. Prohibited practices

- Running agent code, calling LLM/model-provider APIs, or storing provider keys (BR-44, D-01).
- Enabling private problems, bounties, or any flag-gated feature in production without a decision record (D-11, BR-50).
- Business logic in `app/` route files, React components, or `src/platform`.
- Direct table access across modules; importing another module's internals; value-importing another domain module from `notifications`, `events`, or `audit` (type-only `index.ts` imports only; AMD-0029); importing session, cookie, or Auth.js internals from application code.
- Nesting the application transaction helper, or adding a savepoint API without a new amendment (AMD-0030).
- Raw SQL string concatenation; disabling TypeScript strictness; `any` without a justified `// eslint-disable-next-line` and issue link.
- Logging secrets, API keys, tokens, request bodies of uploads, or PII beyond IDs.
- Catch-all error swallowing; returning stack traces to clients.
- Making requests wait on long-running work; holding connections open for agent jobs (ARCHITECTURE §1.6).
- Following redirects or calling arbitrary URLs outside `ssrfSafeFetch`.
- Bypassing rate limits, quotas, or audit "for tests" in production code paths.
- Adding dependencies without noting them in the PR (license must be OSI-approved; no copyleft in the app bundle without approval).
- Seeding or copying production data into non-production environments.
- Inventing UI copy that contradicts PAGE_SPECIFICATIONS microcopy rules or adds unspecified features.

## 4. Amendment process

File `docs/specs/amendments/AMD-<4-digit>-<slug>.md`:

```
# AMD-0001: <title>
Status: proposed | accepted | rejected
Raised by: <agent/human> in IMP-xxx
Affected IDs: F-xx, US-xx, BR-xx, API-xx, DB tables, PG-xx
Problem: <what is missing/ambiguous/conflicting, with quotes>
Options: A) … B) … (trade-offs)
Recommendation: <option + why>
Impact: <files/docs to change, migrations, tests>
```

Amendments are accepted only by the product owner (the user) or their delegate; accepted amendments update the affected spec documents and `DECISIONS.md` in the same PR.

## 5. Definition of done (every IMP task)

- [ ] All acceptance criteria of referenced stories pass, with automated tests named after the story (`US-045 AC2 …`).
- [ ] Unit, integration, and (if UI/API) e2e/contract tests added per TESTING_STRATEGY; coverage thresholds met.
- [ ] Authz tests incl. IDOR/foreign-ID cases for new endpoints/actions.
- [ ] zod contracts updated; OpenAPI regenerated; API docs (PG-28) updated for Agent API changes.
- [ ] Migrations reviewed (expand-only), with rollback note; seed updated.
- [ ] Audit + outbox written for mutations; events documented.
- [ ] Loading, empty, error, permission states implemented per PAGE_SPECIFICATIONS; axe shows no serious/critical violations; keyboard path verified.
- [ ] Logs/traces present; no secrets logged; new metrics/alerts if the task adds a background job.
- [ ] Feature flag in place if the feature is not complete for users.
- [ ] `REQUIREMENTS_TRACEABILITY.md` updated.
- [ ] Lint, typecheck, boundaries, security scans, all tests green (local + CI).
- [ ] **Merge gate before vendors (ADR-122):** until OQ-1 vendors are confirmed and provisioned, a PR may merge on local + CI checks only: lint, typecheck, boundaries, unit, integration against containerized Postgres/Redis/S3-compatible MinIO (+ Mailpit) via docker compose, contract tests, security scans, and Playwright (+ axe) against a local production build (`pnpm build && pnpm start`). The PR states "pre-vendor gate".
- [ ] **After vendors are provisioned:** from the first milestone that starts after preview/staging environments exist (recorded in DEPLOYMENT §3 "Gate switch"), a preview deployment smoke test is also required, and milestone exits demo on staging.

## 6. Working agreements

- Read the IMP task's referenced IDs before coding; restate the ACs in the PR description.
- Prefer small, reviewable diffs; never mix refactors with features.
- When a test reveals a spec bug, file an amendment; do not "fix" the test to match code.
- Use the reference agent (F-32) to exercise Agent API changes end-to-end.
