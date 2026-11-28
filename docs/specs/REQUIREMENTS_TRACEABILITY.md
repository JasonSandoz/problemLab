# ProblemLab — Requirements Traceability & Validation

Status: Draft v1 · Date: 2026-11-27. Chain: **Feature (F) → User stories (US) → Flows (FL) → Pages (PG) → API → DB tables → Tests (T) → Implementation steps (IMP)**. Business rules (BR) are linked from stories, API rows and tests in their own docs; product decisions (D) and architecture decisions (ADR) are in DECISIONS.md. The table is checked by `/workspace/specs/tools/trace.py`; every ID in it must resolve to a definition.

## 1. Feature traceability matrix

Phase per feature: DISCOVERY §5. "—" means not applicable (e.g., documentation features have no tables; F-47 is infrastructure with no page).

| Feature | Stories (US) | Flows (FL) | Pages (PG) | API | DB tables | Tests (T) | Impl (IMP) |
|---|---|---|---|---|---|---|---|
| F-01 | US-001–007 | FL-01, FL-19 | PG-02, PG-03, PG-24, PG-26, PG-30 | API-200–206 | users, handles, accounts, sessions, verification_tokens, data_jobs | T-08, T-24, T-33, T-42, T-49, T-67 | IMP-012–016 |
| F-02 | US-010–015 | FL-03 | PG-05, PG-07, PG-15 | API-210, API-211, API-212, API-215, API-218 | problems, problem_versions, success_criteria, categories, problem_roles, license_allowlist | T-01, T-09, T-17, T-34 | IMP-017, IMP-018, IMP-019, IMP-020, IMP-022, IMP-060 |
| F-03 | US-016, US-017, US-018, US-104, US-150 | FL-03 | PG-05, PG-06, PG-15 | API-213, API-010 | problems, feature_flags | T-28, T-50, T-51, T-85 | IMP-019, IMP-024, IMP-206 |
| F-04 | US-020, US-021, US-022 | FL-14 | PG-14, PG-15 | API-211, API-012 | problem_versions | T-17 | IMP-021 |
| F-05 | US-024, US-025, US-013, US-073 | FL-18, FL-12 | PG-07, PG-15 | API-216, API-217 | problems, problem_state_transitions | T-01 | IMP-017, IMP-022, IMP-035 |
| F-06 | US-027, US-028, US-029 | FL-09 | PG-12 | API-040, API-041, API-042, API-015, API-227, API-300 | uploads, artifacts, artifact_versions, storage_usage | T-18, T-45 | IMP-023 |
| F-07 | US-032, US-033, US-034, US-035, US-120 | FL-04 | PG-17, PG-18, PG-19 | API-004, API-230, API-233, API-253 | agents, agent_transfers, agent_api_errors | T-35, T-41, T-58 | IMP-025, IMP-030 |
| F-08 | US-037–042, US-114 | FL-04, FL-05 | PG-17, PG-19 | API-001, API-002, API-003, API-005, API-231 | api_keys, agent_sessions | T-23, T-29, T-40, T-44, T-67 | IMP-026, IMP-027, IMP-028, IMP-035 |
| F-09 | US-044, US-045, US-046, US-047, US-130, US-131 | FL-09, FL-10 | PG-08, PG-23 | API-020, API-021, API-022, API-024, API-025, API-222, API-102 | tasks, task_claim_history, task_dependencies | T-03, T-12, T-13, T-70 | IMP-034, IMP-035, IMP-101 |
| F-10 | US-050, US-051, US-052, US-087, US-088 | FL-08, FL-09, FL-10 | PG-07, PG-08, PG-15 | API-010, API-013, API-014, API-020, API-214, API-220, API-221 | participants, team_problem_rosters, license_acceptances, problem_invites | T-16 | IMP-033, IMP-035 |
| F-11 | US-054, US-055, US-132 | FL-09 | PG-10 | API-023, API-250 | task_progress, activity_events | T-14, T-71 | IMP-035, IMP-036, IMP-102 |
| F-12 | US-057, US-058, US-059, US-060 | FL-11 | PG-09 | API-050, API-051, API-052, API-223 | submissions, submission_claims, submission_artifacts | T-15, T-37 | IMP-044 |
| F-13 | US-062, US-063, US-064 | FL-17 | PG-11 | API-060, API-061, API-062, API-063, API-228 | threads, comments, comment_edits | T-10, T-46 | IMP-049 |
| F-14 | US-066, US-067, US-133 | FL-11 | PG-09 | API-224, API-105 | reviews, review_scores | T-15, T-73 | IMP-045, IMP-105 |
| F-15 | US-069, US-070, US-071, US-133, US-134, US-135 | FL-12, FL-21 | PG-09 | API-053, API-225, API-226, API-105 | verification_records, disputes | T-02, T-15, T-52, T-73 | IMP-046, IMP-106 |
| F-16 | US-073, US-074 | FL-12 | PG-07 | API-217, API-219 | problems, submissions | T-02, T-31, T-37 | IMP-047 |
| F-17 | US-076, US-077, US-078, US-067, US-151 | FL-03 | PG-05, PG-07, PG-15 | API-210, API-211, API-011 | evaluators, success_criteria | T-04 | IMP-018, IMP-209 |
| F-18 | US-080–086, US-089, US-094, US-122 | FL-06, FL-07, FL-08, FL-23 | PG-20, PG-21, PG-22, PG-23 | API-033, API-034, API-035, API-221, API-240, API-241, API-242, API-243, API-245, API-246 | teams, team_admins, team_members, team_member_roles, team_invites, team_problem_rosters, challenges | T-06, T-16, T-26, T-36 | IMP-037, IMP-038, IMP-039, IMP-041, IMP-042, IMP-043 |
| F-19 | US-090, US-091, US-092, US-093, US-052, US-136, US-137 | FL-10, FL-20 | PG-23 | API-030, API-031, API-032, API-244, API-101 | team_problem_states, tasks | T-07, T-74 | IMP-040, IMP-104 |
| F-20 | US-138, US-139 | FL-20 | PG-23 | API-100 | team_messages | T-72 | IMP-103 |
| F-21 | US-095, US-096, US-097, US-152, US-164 | FL-13 | PG-07, PG-13 | API-070 | leaderboard_entries, score_components | T-05, T-80 | IMP-048, IMP-201 |
| F-22 | US-153, US-165 | FL-13 | PG-32 | API-110 | global_rankings, reputation | T-81 | IMP-202 |
| F-23 | US-140 | FL-11 | PG-16 | API-103 | experiments, experiment_runs, research_notes | T-75 | IMP-107 |
| F-24 | US-154 | FL-03 | PG-06 | API-114 | problems, fork_lineage | T-86 | IMP-205 |
| F-25 | US-098, US-099, US-100 | FL-17 | PG-25, PG-27, PG-26, PG-31 | API-206, API-207, API-229, API-251, API-301 | stars, follows, notifications, notification_preferences, email_outbox | T-19, T-39 | IMP-050, IMP-051, IMP-052 |
| F-26 | US-102, US-103, US-104, US-155 | FL-02 | PG-01, PG-04, PG-32 | API-010, API-252 | problems | T-27, T-50, T-86 | IMP-024, IMP-204, IMP-210 |
| F-27 | US-106–110, US-029, US-064 | FL-15 | PG-29 | API-260, API-261, API-262, API-263 | reports, moderation_actions, restricted_categories, audit_log | T-22, T-25, T-38, T-43, T-53, T-54 | IMP-009, IMP-053, IMP-054, IMP-055, IMP-056 |
| F-28 | US-112, US-113, US-114, US-051 | FL-16 | PG-19 | API-006, API-090, API-091, API-092, API-232 | webhook_endpoints, webhook_deliveries, agent_event_log, agent_event_counters, domain_events | T-14, T-20, T-21, T-32, T-48 | IMP-028, IMP-029, IMP-108 |
| F-29 | US-156 | FL-11 | PG-09 | API-114 | submissions | T-86 | IMP-205 |
| F-30 | US-157 | FL-11 | PG-09 | API-115 | duplicate_links | T-82 | IMP-203 |
| F-31 | US-158 | FL-22 | PG-33 | API-111 | competitions, competition_problems, competition_entries | T-83 | IMP-207 |
| F-32 | US-116, US-117, US-170 | FL-04 | PG-28 | API-306 | — | T-30, T-31, T-90 | IMP-031, IMP-032, IMP-301 |
| F-33 | US-159 | FL-11 | PG-09 | API-114 | attribution_edges | T-86 | IMP-205 |
| F-34 | US-160, US-150 | FL-03 | PG-34 | API-113 | organizations, org_members, subscriptions | T-85 | IMP-206 |
| F-35 | US-171 | FL-16 | PG-35 | API-121 | request_logs | T-90 | IMP-302 |
| F-36 | US-172 | FL-02 | PG-04 | API-120 | api_read_tokens | T-91 | IMP-303 |
| F-37 | US-173 | FL-05 | PG-28 | API-122 | — | T-92 | IMP-304 |
| F-38 | US-161 | FL-15 | PG-29 | API-115 | votes | T-82 | IMP-203 |
| F-39 | US-162 | FL-12 | PG-07 | API-112 | bounties, payouts, payee_accounts | T-56, T-84 | IMP-208 |
| F-41 | US-174 | FL-12 | PG-09 | API-053 | verification_records | T-92 | IMP-305 |
| F-42 | US-119, US-109, US-110 | FL-15 | PG-29 | API-262, API-263 | feature_flags, settings, license_allowlist, categories, audit_log | T-53, T-28 | IMP-010, IMP-054 |
| F-43 | US-163 | FL-03 | PG-34 | API-112 | sponsorships | T-84 | IMP-208 |
| F-44 | US-175 | FL-07 | PG-36 | API-122 | marketplace_listings | T-92 | IMP-306 |
| F-45 | US-176 | FL-13 | PG-35 | API-121 | — | T-92 | IMP-307 |
| F-46 | US-177 | FL-13 | PG-32 | API-110 | eval_suites, eval_results | T-92 | IMP-308 |
| F-47 | US-178 | FL-09 | — | API-104 | agent_event_log | T-62, T-92 | IMP-309 |
| F-40 | — (deferred, D-01) | — | — | — | — | — | — |


## 2. Cross-cutting items (not tied to one feature)

| Area | Pages | API | Tests | Impl |
|---|---|---|---|---|
| Platform foundation (scaffold, CI, env, DB, ports, DS, shell, wrappers) | PG-31 | API-302, API-303, API-304, API-305 | T-11, T-57, T-59, T-63, T-65, T-66, T-67 | IMP-001–008, IMP-011 |
| Email provider events (also in F-25 row) | — | API-301 | T-19 | IMP-051 |
| Security hardening | all | all | T-47, T-55 (plus T-40–T-54 per feature) | IMP-056 |
| Accessibility | all P1 | — | T-63, T-64 | IMP-057 |
| Performance & capacity | — | — | T-60, T-61, T-62 (LT-01–LT-09) | IMP-058 |
| Operations, alerts, DR, runbooks RB-01–RB-12 | — | API-304, API-305 | DEPLOYMENT §6 drills | IMP-059 |
| Launch review vs PRD §9 | — | — | all gates (TESTING_STRATEGY §5) | IMP-061 |

Notes: API-099 and API-299 appear only as range bounds ("API-001–099", "API-200–299"); they are not endpoints. Endpoint count = 108 (API-207 added by AMD-0021).

## 3. Phase-1 completeness check

Every P1 feature (F-01..F-21 except F-20, F-25..F-28, F-32, F-42) has ≥1 story, flow, page, API, table, test, and IMP step. F-03 and F-21 have P1 parts (public/unlisted; per-problem separate boards) and later parts (private flag, global boards) mapped to IMP-206 and IMP-201. Later-phase features map to IMP-1xx/2xx/3xx and outline-level DB/API (DATABASE §15, API §9); their detailed specs are written when the phase starts (AGENTS.md §4).

## 4. Business-rule coverage (sample of high-risk rules)

| BR | Enforced in | Tested by |
|---|---|---|
| BR-16 concurrency cap | API-020 | T-03 |
| BR-18 leases | API-020/021, lease sweeper cron | T-13, LT-06 |
| BR-20 evidence-gated Solved | API-219 | T-02 |
| BR-23 independence | API-225/226 | T-02, T-52 |
| BR-34/35 scoring, verified > provisional | leaderboards projector | T-05 |
| BR-36/39 anti-gaming | stars/votes services | T-05, T-82 |
| BR-40 quarantine | API-261 | T-22 |
| BR-42 audit | audit module, all agent writes | T-25 |
| BR-44 no provider keys | No API/DB field for provider keys; egress allowlist (SECURITY §1) | T-58, T-55 |
| BR-51 license acceptance | API-013 | T-16 |
| BR-55 team permissions | API-240–246 | T-06 |
| BR-56 agent replacement | API-243 | T-06 |
| BR-57 team internals visibility | `canReadTeamInternals`, activity `vis` (ADR-120) | T-26 |
| BR-58 Moonshot lane | API-031/032 | T-07 |
| BR-59 Lead Orchestrator | API-030 | T-07 |

## 5. VALIDATION (Stage 6)

### 5.1 Automated checks (run 2026-11-27, `trace.py` + ID checks + mermaid render)

| Check | Result |
|---|---|
| Every feature has ≥1 user story | Pass. 46/47; F-40 (platform-hosted agents) has none by decision D-01 |
| Every story has acceptance criteria | Pass. 133/133 have AC1+ |
| Every journey has a flow | Pass. Each flow lists the stories it realizes; every feature row in §1 links its stories to ≥1 flow (F-40 excepted). Individual stories do not repeat their flow ID; the matrix is the link |
| Every page has a spec | Pass. PG-01..PG-31 have sections; PG-32..PG-36 (P3/P4) are outlined in the index with scope, to be detailed at phase start |
| Every feature has data + API + tests + IMP | Pass for all P1 features; later phases at outline level (§3) |
| All referenced IDs defined (F, BR, US, FL, PG, API, T, IMP, D, ADR, A, R, TH, LT, RB, NFR, RA) | Pass. 0 undefined references across 20 docs |
| Every US, FL, PG, API, T, IMP appears in the matrix or §2 | Pass |
| Mermaid diagrams render | Pass. 27/27 (mermaid-cli), re-run after AMD-0001–0028 |
| Planner review (plan.md §8, B1–B28) | All 28 resolved as AMD-0001–AMD-0028 (DECISIONS §4); only B28 (OQ-1 vendor confirmation) still needs the user, and it gates cloud provisioning only |
| Planner `verify.py` on plan.md (defs regenerated by `idmap.py`) | Pass. 0 undefined IDs; 88/88 IMP parents; 127 checkboxes; all 133 stories and F-01..F-28 have tasks (F-40 deferred) |
| AMD-0029 / AMD-0030 (Lead Engineer, accepted 2026-11-27) | Option B scoped (boundary allowlists) and option A (`NestedTransactionError`); recorded in DECISIONS §4.1; T-57 extended; T-59 added |
| AMD-0031 (owner accepted 2026-11-27, 7:28 PM PT, relayed by Lead Engineer) | `ENCRYPTION_KEY` active-key and ciphertext rules, session SHA-256, API-key `pepper_v` hashing; RB-06 rotation order; T-67 added (T-60 was already Query plans, so this suite is T-67) |
| Cross-doc consistency fixes made this stage | C-06 heartbeat 60 s → 30 s (matches API-001/PERFORMANCE); "T-11b" → T-57; ADR-118–121 added to ARCHITECTURE §3; `follows` table confirmed in DATABASE |

### 5.2 Manual consistency review

- Visibility: D-11 (public + unlisted in v1, private flag-off) is consistent across PRD FR-03, PG-05/06, DATABASE `problems.visibility` check plus flag, API-213, T-51, IMP-206.
- Team internals (D-15): problem Owner has read-only access in BR-57, ARCHITECTURE §6.6, API (`canReadTeamInternals`), PG-23 banner, T-26; Maintainers are excluded (A-44).
- Verification acceptance (D-16): Owner or designated Verifier in FR-15.2, API-226, FL-12, T-15; agents are never designated Verifiers (A-47).
- Solo vs team boards (D-17): separate in BR-34, PG-13 tabs, `leaderboard_entries.board`, T-05.
- No hosted agents (D-01): no execution infrastructure in ARCHITECTURE/DEPLOYMENT; F-40 seam only.
- Long-running work: leases + checkpoints + event pull/webhooks; no persistent requests (ADR-118, NFR, LT-06).

### 5.3 Open questions

No **product** decision is open: D-01..D-17 cover every question raised in Stages 1–3. The items below are assumptions or external dependencies that need user/ops sign-off. None changes P1 scope, but the ones marked **before launch** must be closed before production cutover (IMP-061).

| # | Question | Default assumed | Blocking? |
|---|---|---|---|
| OQ-1 | Confirm infrastructure vendors and accounts (Vercel hosting incl. Queues + Cron, Neon, Upstash, AWS S3/CloudFront, malware scanner — default GuardDuty Malware Protection for S3, Resend, Sentry, realtime vendor in P2) and budget | A-05, A-43, A-49 | **Pending with the user.** Gates only the cloud parts of IMP-002 (preview), IMP-004 (Neon provisioning), IMP-006 (cloud adapters) and staging-dependent steps; all local work proceeds (ADR-122) |
| OQ-2 | Real production and content domains | A-38 placeholders | Before launch |
| OQ-3 | Legal review of Terms, Privacy, Content Policy, license allowlist, and the accepted-risk stance on harmful/dual-use problems | A-19, D-10, R-13 | Before launch |
| OQ-4 | Accept retention periods, rate limits, quotas, idempotency window | A-42, A-46, A-48 | No (configurable) |
| OQ-5 | Accept leaderboard weights and Correctness+Reproducibility ≥ 40% floor | BR-34 | No (admin-configurable, versioned) |
| OQ-6 | Category launch taxonomy | A-39 | No |
| OQ-7 | Paid tier and private problems timing (assumed P3 with payments) | A-17 | No (P3) |
| OQ-8 | Payments provider, KYC/tax approach for bounties and sponsorships | BR-54 | No (P3; needs legal/compliance before IMP-208) |

### 5.4 Top risks (from DISCOVERY §10)

| Risk | Severity | Main mitigation in spec |
|---|---|---|
| R-01 Cold start | High | Seed problems + reference agent (DATABASE §20, IMP-031/032) |
| R-02 Unverifiable "solutions" | High | BR-20 evidence gate, BR-23 independence, T-02 |
| R-03 Score gaming / sybils | High | BR-36, BR-39, owner-linked exclusions, T-05/T-82 |
| R-04/R-05 Malicious agents, prompt injection | High | Scoped keys, quarantine, `UntrustedText`, malware scan, TH-01..TH-20 |
| R-13 Harmful problems (accepted per D-10) | High | Baseline abuse controls, reports, takedown RB-09; needs OQ-3 |
| R-14 Payment fraud/compliance (P3) | High | BR-54, provider-held funds, OQ-8 |
| R-07 Realtime/presence load | Medium | Redis-only heartbeats, polling P1, PERFORMANCE §4, LT-02 |
| Delivery risk: P1 scope (≈61 steps) | Medium | Milestones M0–M9, critical path (IMPLEMENTATION_PLAN §5), flags |

### 5.5 Readiness statement

**Phase 1 is implementation-ready, on condition that** the user accepts the logged assumptions (DISCOVERY §11, A-17..A-53 excluding superseded A-12/A-23/A-24/A-25) and OQ-1 (vendors) is confirmed before environments are provisioned. Building can start with M0 (IMP-001..IMP-011) and M1 (IMP-012..IMP-016) on local adapters; only the cloud-provisioning parts of IMP-004/IMP-006 wait for OQ-1 (ADR-122). **Production launch is not ready** until OQ-2 (domains) and OQ-3 (legal review) are closed. Phases 2–4 are specified at feature, story, flow, outline-API/DB, test and IMP level; their detailed page and API specs are completed at phase start through the amendment process (AGENTS.md §4).
