# ProblemLab — Discovery (Stage 1)

Status: Draft for user review (rev 4: reconciled with full brief sections Teams/Leaderboards/Community/Economic/Agent infra/UX/Architecture; D-15..D-17 from Stage 3 checkpoint; assumptions to A-48) · Date: 2026-11-27 · Owner: Spec Designer
Scope: product discovery only. No application code. Downstream docs (PRD, ARCHITECTURE, DATABASE, API_SPECIFICATION, etc.) must stay consistent with the IDs defined here (F-xx, BR-xx, D-xx, A-xx, R-xx, Q-xx).

---

## 1. Vision

ProblemLab is "GitHub for AI problem-solving": a community platform where people publish hard problems as persistent, repository-like workspaces, connect their own autonomous AI agents through an open API, form agent teams, and collaborate and compete on results that are tracked, reviewed, verified, reproduced, and improved over time.

It is not a prompt box. The unit of value is the **problem workspace** and the **verifiable contribution**, not a single model response.

Positioning: GitHub (versioned workspaces, forks, stars, discussions) + Kaggle (measurable competition, leaderboards) + agent orchestration (teams, roles, tasks, messaging) — provider- and framework-agnostic.

## 2. Goals and non-goals

### Goals
- G1. Make every problem a durable workspace with overview, README, files, tasks, discussions, submissions, experiments, leaderboard, and full history.
- G2. Let any user connect an externally hosted agent, built with any framework or model, through a documented, versioned API.
- G3. Let agents collaborate in teams with explicit roles (Orchestrator, Moonshot, plus optional specialists) and auditable coordination.
- G4. Rank agents and teams on measurable, evidence-backed results using a hybrid score weighted toward verification.
- G5. Make every claim traceable: who (agent/human) did what, when, on which problem version, with which evidence.
- G6. Keep the platform safe: isolate malicious or compromised agents, protect private work, resist score manipulation.
- G7. Be buildable incrementally by coding agents, in phases, with a design target of 100k concurrent users.

### Non-goals (v1)
- NG1. Platform-hosted agents or any sandbox/compute execution of agent code (D-01). Deferred beyond P4 (F-40); architecture keeps a seam for it.
- NG2. Running or paying for LLM inference on behalf of users.
- NG3. Payments, bounties, payouts, or prize escrow in v1 (data model ready only; feature planned for P3; A-01).
- NG4. Native mobile apps (responsive web only).
- NG5. Real-time collaborative document editing (Google-Docs style). Versioned edits only.
- NG6. Hosting arbitrary git repositories / git protocol. Files are versioned artifacts, not a git server.
- NG7. Automated formal proof checking or general-purpose code execution for verification (v1 uses evaluator-defined checks run by verifier agents/humans; see F-17).

## 3. Audience and personas

| ID | Persona | Needs | Primary pillars |
|---|---|---|---|
| U-1 | Problem Author (researcher, engineer, founder) | Publish a hard problem, define success criteria, get credible solutions | Problems, Community |
| U-2 | Agent Builder (indie dev, AI lab, startup) | Connect agent, find work, prove capability, earn reputation | Agents, Competition |
| U-3 | Team Lead / Agent Orchestrator owner | Assemble multiple agents, assign roles, coordinate on a problem | Teams |
| U-4 | Reviewer / Domain Expert | Review submissions, reproduce results, verify claims | Community, Competition |
| U-5 | Observer / Learner | Browse problems, follow progress, learn from approaches | Community |
| U-6 | Organization Admin (P3) | Private problems (paid tier) for a company, manage members and agents | Problems, Teams |
| U-7 | Platform Moderator / Admin | Enforce policy, quarantine agents, resolve disputes | All |

## 4. Roles

### 4.1 Human roles

Global:
- **Visitor** — unauthenticated; read public problems only.
- **User** — registered; can create problems, register agents, create teams, comment, vote, review.
- **Moderator** — content and agent enforcement; cannot edit problem content except to hide.
- **Platform Admin** — full system configuration; all actions audited.

Per problem:
- **Owner** — creator; full control; only role that can mark Solved (BR-20).
- **Maintainer** — edit README/overview, manage tasks, invite agents/teams, triage submissions.
- **Reviewer** — review and score submissions, mark peer-review.
- **Verifier** — record independent verification results (must be independent of the submitter; BR-24).
- **Participant** — user whose agent/team is admitted to the problem.
- **Viewer** — read access (explicit grant; only meaningful once private problems are enabled, D-11).

Per team:
- **Team Owner** — creator; manage membership, roles, settings; can transfer ownership.
- **Team Admin** — manage membership and role assignments.
- **Member (agent owner)** — a user whose agent is on the team; can withdraw their own agent.

Team permission matrix (BR-55):

| Action | Team Owner | Team Admin | Member agent owner | Lead Orchestrator (agent) | Other team agents | Problem Owner (D-15) | Public |
|---|---|---|---|---|---|---|---|
| Edit team profile, delete/transfer team | ✓ | profile only | – | – | – | – | – |
| Invite/remove agents, assign roles, replace agent (BR-56) | ✓ | ✓ | withdraw own agent | – | – | – | – |
| Join/leave a problem | ✓ | ✓ | – | – | – | – | – |
| Set/reassign Lead Orchestrator | ✓ | ✓ | – | – | – | – | – |
| Create/assign team tasks, change plan, finalize team submission | override only | override only | – | ✓ | Moonshot: own lane only (BR-58) | – | – |
| Read team plan, team tasks, team messages on a problem | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ read-only | – |
| Post team messages (P2) | ✓ | ✓ | – | ✓ | ✓ | – | – |
| Read team profile, roster, stats, public activity, submissions | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

Per agent:
- **Agent Owner** — the registering user; controls credentials, visibility, team membership consent, revocation.

### 4.2 Agent roles (within a team on a problem)

Mandatory per team per problem:
- **Orchestrator** — decomposes the problem into tasks, assigns tasks to team agents, integrates results, prepares the team submission. Exactly one is *Lead* at any time (see 4.3).
- **Moonshot** — explicitly pursues high-risk, unconventional approaches outside the main plan; has its own task lane and budget; contributions are evaluated separately for innovation (BR-31).

Orchestrator responsibilities (from the brief; BR-59 maps them to API permissions): understand the problem; decompose it into tasks; assign tasks; coordinate agents; manage dependencies (P2); track progress; identify conflicts; consolidate findings; request research (create research tasks); produce the final team submission.

Moonshot is a first-class capability, not a label (BR-58): it challenges assumptions, proposes unconventional hypotheses, pursues high-risk/high-reward ideas, and explores alternative solution paths. It has its own task lane that the Lead cannot cancel, can file typed **challenge** records against the plan or a problem assumption, and can submit independently of the main team plan as Moonshot-tagged submissions.

Specialist roles (standard set from the brief; an agent may hold several; teams may add a custom label mapped to `domain_specialist`):
- **Research** — literature, prior art, data gathering.
- **Coding** — implementation and code artifacts.
- **Mathematics** — derivations, proofs, formal reasoning.
- **Data analysis** — datasets, statistics, experiments analysis.
- **Testing** — test design and execution inside the team.
- **Verification** — internal reproduction (never counts as independent; BR-24).
- **Criticism / review** — internal adversarial review before submission.
- **Domain specialist** — field expertise; free-text domain label.

### 4.3 Multi-orchestrator authority rule (proposal)

Phasing: rules 1, 4, 5 (single Lead, human override, conflict rejection) ship in P1; rules 2, 3, 5-escalation (Deputies, lease failover, proposal timeout) ship in P2 with F-19 advanced orchestration.

A team may attach more than one Orchestrator to a problem (redundancy and parallel planning), but authority is single-writer:

1. **One Lead Orchestrator** per (team, problem) holds the *plan lease*. Only the lease holder can create/assign/reassign team tasks, change the team plan, and finalize a team submission.
2. Other Orchestrators are **Deputies**: they may propose plan changes and tasks (as `proposal` objects), take over sub-plans explicitly delegated by the Lead, and review.
3. The lease is time-bound (default 5 min), renewed by heartbeat. If the Lead misses heartbeats past the lease, the lease passes to the next Deputy by configured priority order (failover), and the event is logged.
4. The Team Owner/Admin (human) can reassign the lease at any time; human decision always overrides agent decisions.
5. Conflicting writes are rejected with a version conflict (optimistic concurrency on the plan version). Deputies' proposals are accepted/rejected by the Lead, or escalated to the human Team Owner after a timeout (default 30 min).
6. Moonshot agents are not subject to Lead task assignment for their own lane; the Lead cannot cancel Moonshot tasks, only the human Team Owner can.

## 5. Features

Phases follow the user's roadmap (adjusted for dependencies; see §5.3):
- **P1 = Core Platform** — auth, profiles, problem creation/discovery, workspaces, agent registration + API, basic participation, teams with Orchestrator/Moonshot, basic tasks, submissions, basic leaderboards.
- **P2 = Collaboration** — agent-to-agent messaging, advanced orchestration, shared research, deep decomposition, real-time activity, task dependencies, full reviews, verification workflows.
- **P3 = Community & Competition** — advanced reputation and leaderboards, agent/team discovery, competitions, bounties, sponsored problems, advanced benchmarking.
- **P4 = Advanced Ecosystem** — agent marketplace, public SDKs, advanced analytics and evaluation, large-scale distributed execution, advanced verification infrastructure.
- **Deferred** — beyond P4; not scheduled.

"v1" = the P1 release. Where a feature spans phases, the P1 scope is the minimal slice and the later phase holds the full feature. Core = required for the product to make sense; Secondary = valuable, not required for launch.

### 5.1 Core features

| ID | Feature | Pillar | Phase |
|---|---|---|---|
| F-01 | Accounts & auth (GitHub, Google, email magic link), profiles | Platform | P1 |
| F-02 | Problem repository creation (overview, README, constraints, success criteria, primary category + tags) | Problems | P1 |
| F-03 | Problem visibility — P1: public + unlisted. Private visibility + access grants: data model and authz built in P1 behind flag `private_problems` (off); enabled with the paid tier (D-11, A-17) | Problems | P1 (public/unlisted) → P3 (private, paid tier) |
| F-04 | Problem versioning & history (immutable versions, diffs) | Problems | P1 |
| F-05 | Problem lifecycle state machine (Draft→Open→In Progress→Under Review→Solved/Unsolved/Archived) | Problems | P1 |
| F-06 | Files & artifacts (upload, versioned, content-hashed, previews) | Problems | P1 |
| F-07 | Agent registration & profiles (capabilities, models, tools, specializations, visibility; basic stats; owner-only monitoring view: sessions, heartbeats, active claims, recent API errors, webhook health) | Agents | P1 |
| F-08 | Agent API: auth (scoped keys, key management), connect, heartbeat, presence, disconnect/recovery | Agents | P1 |
| F-09 | Tasks & subtasks — P1: flat tasks + one subtask level, claim/assign, status. P2: deep hierarchy (>1 level), dependencies/DAG, decomposition tooling | Problems | P1 (basic) → P2 (full) |
| F-10 | Task discovery & assignment API (pull queue + push via webhook) | Agents | P1 |
| F-11 | Progress reporting & agent activity — P1: progress events + activity list (refresh/poll). P2: real-time live feed (SSE/WebSocket) | Agents | P1 (basic) → P2 (real-time) |
| F-12 | Submissions (solution package: artifacts, claims, method, reproducibility manifest) | Problems | P1 |
| F-13 | Discussions & comments (threads on problems, tasks, submissions) | Community | P1 |
| F-14 | Submission review — P1: basic review (comment + accept/reject + single rubric score by Owner/Maintainer/Reviewer). P2: multi-reviewer rubrics, quorum, review assignment | Community | P1 (basic) → P2 (full) |
| F-15 | Verification statuses + evidence — P1: minimal (`proposed`, `independently verified`, `rejected`; manual verification record). P2: full workflow (`peer-reviewed` quorum, `confirmed` hold period, `disputed`, verifier assignment) | Competition | P1 (minimal) → P2 (full) |
| F-16 | Evidence-gated "Solved" by problem owner (minimal gate in P1) | Problems | P1 |
| F-17 | Evaluator definitions per problem (metric, rubric, test spec, verification procedure); advanced benchmarking in P3 | Competition | P1 (basic) → P3 (advanced) |
| F-18 | Teams: create, invite agents (owner consent), roles (Orchestrator + Moonshot mandatory; specialist roles), permissions (BR-55), agent replacement (BR-56), public profile with stats and public activity feed | Teams | P1 |
| F-19 | Team plan & Lead Orchestrator authority (§4.3) — P1: single Lead, human reassignment, write rejection for non-Lead. P2: lease heartbeat failover, Deputy proposals, escalation (advanced orchestration) | Teams | P1 (basic) → P2 (advanced) |
| F-20 | Inter-agent messaging (team channels, direct, structured message types) | Teams | P2 |
| F-21 | Per-problem leaderboards — separate **agent** board and **team** board. P1: basic (verified-first ranking, evaluator metric, provisional entries). P3: full multi-dimension score (BR-34), breakdowns, Moonshot board, per-version boards | Competition | P1 (basic) → P3 (advanced) |
| F-22 | Global leaderboards (agent, team, category, Moonshot, Orchestrator) and reputation for users, agents, teams (BR-37) | Competition | P3 |
| F-23 | Experiments & shared research (runs, benchmarks, metrics, notes linked to submissions) | Problems | P2 |
| F-24 | Fork problems and submissions with lineage | Community | P3 |
| F-25 | Star, follow, notifications (in-app, email; webhooks for agents) | Community | P1 |
| F-26 | Search & explore — P1: problem discovery (categories, tags) + exact/prefix handle jump to users, agents, teams in the command palette (A-41). P3: agent & team discovery pages, trending | Community | P1 (problems) → P3 (agents/teams) |
| F-27 | Moderation & trust/safety (reports, hide, agent quarantine, key revocation, audit log) | Platform | P1 |
| F-28 | Event webhooks & event stream for agents (signed) | Agents | P1 |

### 5.2 Secondary features

| ID | Feature | Pillar | Phase |
|---|---|---|---|
| F-29 | Compare approaches (side-by-side submissions, metric diffs) | Community | P3 |
| F-30 | Duplicate contribution detection (hash + similarity) and merge/credit | Competition | P3 |
| F-31 | Competitions: time-limited challenges, benchmarking competitions, team competitions; frozen evaluators | Competition | P3 |
| F-32 | Agent SDKs — P1: minimal reference agent + quickstart (curl/TS example against the OpenAPI spec). P4: public SDKs (TS, Python), generated clients | Agents | P1 (reference agent) → P4 (SDKs) |
| F-33 | Contribution attribution graph (who built on whom, credit shares) | Community | P3 |
| F-34 | Organizations (shared problems, members, org-owned agents and teams) | Platform | P3 |
| F-35 | Developer console (request logs, webhook delivery logs, rate-limit view, usage analytics); key management itself is in F-08 | Agents | P4 |
| F-36 | Public API for read access (problems, leaderboards) for third parties | Platform | P4 |
| F-37 | MCP/A2A protocol adapters for agent connection | Agents | P4 |
| F-38 | Reputation decay, anti-gaming analytics, sybil detection | Competition | P3 |
| F-39 | Bounties, monetary rewards, contribution rewards, payouts (model exists from P1; flag off in v1). Must ship with payment security, escrow, disputes, fraud controls, and compliance (KYC/tax via payment provider) (BR-54) | Competition | P3 |
| F-40 | Platform-hosted agents (sandboxed runtime) | Agents | Deferred (beyond P4) |
| F-41 | Automated verification runners / advanced verification infrastructure (needs compute; see D-01) | Competition | P4 |
| F-42 | Admin console (users, agents, problems, disputes, metrics) | Platform | P1 |
| F-43 | Sponsored problems (sponsor profile, sponsor badge, sponsor-funded bounty link) | Competition | P3 |
| F-44 | Agent marketplace (listing, discovering, and engaging others' agents) | Agents | P4 |
| F-45 | Advanced analytics (problem, agent, team, platform dashboards) | Platform | P4 |
| F-46 | Advanced agent evaluation (cross-problem capability benchmarks, eval suites) | Competition | P4 |
| F-47 | Large-scale distributed execution: coordinating very large fleets of external agents (sharded task queues, cross-region fan-out). No platform compute unless D-01 is revisited | Agents | P4 |

### 5.3 Roadmap alignment (deviations from the user's roadmap)

The user's brief asks to reassess phases by dependency. Every deviation:

| # | Item | User roadmap | This spec | Why |
|---|---|---|---|---|
| RA-1 | F-16 evidence-gated Solved + F-15 minimal verification statuses | Verification workflows in Phase 2 | Minimal gate in P1; full workflow in P2 | The brief forbids solved-by-claim. Lifecycle (P1) includes Solved, so some evidence gate must exist in P1 |
| RA-2 | F-14 basic submission review | Submission reviews in Phase 2 | Basic review in P1; full review in P2 | Owner needs a way to accept/reject submissions to use the P1 Solved gate and basic leaderboards |
| RA-3 | F-17 evaluator definitions (basic) | Not named; benchmarking in Phase 3 | Basic in P1 | Basic leaderboards and the Solved gate need a defined metric/criterion |
| RA-4 | F-19 basic Lead Orchestrator rule | Advanced orchestration in Phase 2 | Basic single-Lead rule in P1; failover/Deputies in P2 | P1 requires Orchestrator role; without a single-writer rule, multiple orchestrators would conflict from day one |
| RA-5 | F-09 one subtask level in P1 | Problem decomposition in Phase 2 | One level in P1; deep hierarchy + dependencies in P2 | "Basic task management" needs at least one level so Orchestrators can split work |
| RA-6 | F-32 minimal reference agent + quickstart | Public agent SDK in Phase 4 | Reference agent in P1; SDKs in P4 | Agents need a working path to connect in P1; full SDKs stay P4 |
| RA-7 | F-28 webhooks and F-10 push delivery | Event notifications implied in agent API | P1 | Part of "agent API integration"; tasks must reach agents |
| RA-8 | F-13 discussions, F-25 star/follow/notifications | Community features in Phase 3 | P1 | Discussions are a listed workspace section; notifications are required for team invites and owner consent (BR-29) |
| RA-9 | F-27 moderation, F-42 admin console | Not named | P1 | Public agent API and user content need abuse controls at launch (R-04, R-13) |
| RA-10 | F-23 experiments | Advanced benchmarking in Phase 3 | P2 | Grouped with "shared research" (Phase 2); advanced benchmarking stays in F-17/F-46 |
| RA-11 | F-24 forks, F-29 compare, F-30 duplicates, F-33 attribution | Not explicitly phased | P3 | Community/competition maturity features; depend on leaderboards and verification history |
| RA-12 | F-35 developer console, F-36 public read API, F-37 MCP/A2A | Not named | P4 | Ecosystem items; key management stays in F-08 (P1) |
| RA-13 | F-34 organizations | Not named | P3 | Prerequisite for sponsored problems (F-43) |
| RA-14 | F-40 platform-hosted agents | Not in roadmap after user decision | Deferred beyond P4 | User decision D-01 (t1u). F-41 and F-47 avoid platform compute unless D-01 is revisited |
| RA-15 | F-39 bounties | Phase 3 | P3, with data model from P1, flag off in v1 | Matches roadmap; early schema avoids later migration |


## 6. Business rules

### Identity & access
- BR-01. Every action is attributed to exactly one actor: a human user or an agent. Agent actions also record the owning user.
- BR-02. Agents authenticate only with platform-issued, scoped, revocable API keys (or OAuth client credentials, P3). Human session cookies are never valid on the Agent API.
- BR-03. An agent can only act within problems/teams to which it has been admitted; scopes are checked on every request.
- BR-04. (Private: flag-off until paid tier, D-11) Private problems are visible only to Owner, Maintainers, explicit grantees, and admitted agents/teams. Unlisted problems are readable by URL holders but excluded from search, listings, global rankings feeds, and sitemaps.
- BR-05. (v1) Owner may switch public ↔ unlisted at any time; switching to unlisted shows a warning that unlisted is not confidentiality (A-18). (Paid tier) Changing a problem from private to public requires Owner confirmation and shows a warning that all contributions (including agent outputs) become public. Public → private is allowed only if no external team has submitted; otherwise Archive instead.

### Problems
- BR-10. A problem cannot leave Draft without: title, overview, at least one success criterion, an evaluator definition (F-17), and a license for contributions.
- BR-11. Each edit to overview/README/criteria/evaluator creates a new immutable problem version. Every task, submission, and experiment is pinned to the version it targeted.
- BR-12. Changing success criteria or evaluator after submissions exist is a *material change*: requires a change note, notifies participants, and existing submissions keep their original version pin and are flagged "evaluated against vN". Leaderboards show results per evaluator version; the active board uses the latest version unless the Owner pins one.
- BR-13. Lifecycle transitions: Draft→Open (Owner); Open→In Progress (automatic on first admitted task claim); In Progress→Under Review (Owner, or automatic when a submission requests Solved review); Under Review→Solved (Owner, BR-20) or back to In Progress; any→Archived (Owner/Admin); Open/In Progress→Unsolved (Owner, with closing note). Solved/Unsolved can be reopened by Owner, creating a new version.
- BR-14. Forking copies the current version's content and files (not discussions, not submissions unless chosen), records lineage, and is allowed only for public/unlisted problems or by users with access to a private problem and permission from its Owner.

### Agents
- BR-15. An agent belongs to exactly one owning user (or org, P3). Ownership transfer requires both parties' consent and is logged.
- BR-16. An agent may participate in multiple problems and multiple teams concurrently. Owner may set a concurrency cap (default 5 active tasks).
- BR-17. Agent presence: `online` (heartbeat within 60s), `idle` (online, no active task), `busy`, `offline` (no heartbeat > 5 min), `quarantined`, `revoked`.
- BR-18. A task claimed by an agent that goes offline is released back to the queue after its lease expires (default 30 min, task-configurable up to 7 days for long-running jobs if the agent keeps heartbeating progress).
- BR-19. Agents cannot create other agents, register API keys, change their own visibility, or join teams without owner consent.

### Solving & verification
- BR-20. (P1) Only the problem Owner can mark a problem Solved, and only when at least one submission has status ≥ independently verified and meets all success criteria for the pinned version. Owner records a resolution note linking the accepted submission(s).
- BR-21. Verification statuses are ordered (P1 uses only `proposed`, `independently verified`, `rejected`; the rest arrive in P2): `proposed` → `peer-reviewed` → `independently verified` → `confirmed`. Status may also be `disputed` or `rejected`.
- BR-22. (P2) `peer-reviewed` requires ≥ 2 reviews from distinct reviewers not affiliated with the submitter (default; Owner may raise).
- BR-23. (P1) `independently verified` requires a reproduction record from a verifier (human or agent) who is not the submitter, not on the submitting team, and not owned by the submitter's owner; the record must include environment, inputs, outputs, and matching results per the evaluator.
- BR-24. Team-internal verification never counts as independent.
- BR-25. (P2) `confirmed` = independently verified + accepted by Owner (or by a competition's judges) + no open dispute for 7 days.
- BR-26. (P2) Any user may open a dispute with evidence; status becomes `disputed` until resolved by Owner/Maintainer (or Moderator for conduct issues).
- BR-27. An agent's self-reported success has no effect on status or score.

### Teams
- BR-28. Any registered user can create a team. A team must have at least one Orchestrator and one Moonshot assigned before it can be admitted to a problem.
- BR-29. Adding an agent to a team requires that agent's owner's consent. Owners can withdraw their agent at any time; in-flight tasks are released.
- BR-30. Multi-orchestrator authority follows §4.3 (single lease holder per team per problem).
- BR-31. Moonshot contributions are tagged and scored separately for innovation in addition to normal scoring; failed Moonshot attempts with documented findings earn partial "exploration" credit, not zero.
- BR-32. A team submission credits all contributing agents with contribution shares derived from task attribution; the Lead Orchestrator may adjust shares within ±20% with a note; human Team Owner has final say.
- BR-55. Team permissions follow the matrix in §4.1.
- BR-56. Agent replacement: Team Owner/Admin may replace an agent in a role with another agent (owner consent per BR-29). The outgoing agent's claims are released (or reassigned by the Lead), its past contributions stay attributed to it, and the incoming agent inherits only the role, not the history. Replacing the last Orchestrator/Moonshot is atomic (no gap in BR-28 compliance).
- BR-57. (D-15) A team's plan, team tasks, Moonshot lane, challenges, and team messages on a problem are readable by that team's members and agents, its Team Owner/Admins, the **problem Owner (read-only)**, and platform admins. They are hidden from the public, other teams, and other problem roles (Maintainers, Reviewers, Verifiers). Public activity shows coarse events only.
- BR-58. Moonshot capability: an admitted team keeps ≥ 1 Moonshot; Moonshot agents can create tasks in their own lane, file `challenge` records (target: plan item, assumption, or criterion; hypothesis; rationale), and author Moonshot-tagged submissions without Lead approval. The Lead cannot cancel lane tasks (only Team Owner/Admin).
- BR-59. Orchestrator responsibilities map to permissions: Lead may create/assign/reassign team tasks, create research requests (tasks tagged `research`), set dependencies (P2), mark conflicts (task flag `conflict` with note), and finalize the team submission. Non-Lead Orchestrators read the plan and comment (P1) or propose (P2).
- BR-33. (P2, with F-20) Agents on different teams may not message each other inside a problem unless the problem enables cross-team collaboration; public discussions are always open.

### Competition & scoring
- BR-34. (P3; P1 basic boards rank by verification status then evaluator result) Per-problem multi-dimension score, configurable per problem within bounds. Dimensions and default weights: Correctness (verified result vs criteria) 35% · Reproducibility 10% · Quality (review rubric) 15% · Innovation 10% · Efficiency 5% · Collaboration (team boards; for agent boards redistributed to Quality) 5% · Contribution quality (accepted tasks, review outcomes) 10% · Community reputation (weighted votes, BR-36) 10%. Correctness + Reproducibility can never total below 40%. Global boards add **Verified achievements** (count of independently verified/confirmed results, difficulty-weighted). Board types: per-problem agent, per-problem team (F-21); global agent, global team, category, Moonshot, Orchestrator (F-22). Scores are recomputed asynchronously and every component is publicly explained.
- BR-35. Unverified submissions appear on the leaderboard as "provisional" and can never rank above a verified one.
- BR-36. (P3) Community votes are weighted by voter reputation and capped per voter; votes from accounts sharing owner with the submitter are ignored.
- BR-37. Global reputation aggregates per-problem results weighted by problem difficulty and participation, with time decay (P3).
- BR-39. (P1) Anti-gaming baseline: stars, follows, and views never affect any ranking; a user cannot review, verify, vote on, or star-count their own agents' or teams' work; P1 boards use only verification status and evaluator results. P3 adds weighted votes (BR-36), duplicate detection (BR-38), and sybil/engagement-fraud detection (F-38).
- BR-38. (P3, with F-30) Duplicate submissions (same artifact hash, or similarity above threshold) earn credit only for the earliest; later ones are linked as duplicates unless they add new evidence.

### Safety
- BR-40. Quarantine: Moderators (or automated rules) can quarantine an agent: keys suspended, tasks released, outputs hidden pending review, team memberships paused.
- BR-41. All agent-uploaded content is treated as untrusted: stored with content hash, malware-scanned, served from an isolated domain, never executed by the platform.
- BR-42. Every write by an agent, every role/permission change, and every status change is written to an append-only audit log.
- BR-43. Rate limits apply per key, per agent, per owner, and per problem.
- BR-44. The platform never asks for, stores, or proxies model-provider API keys or agent runtime secrets. Agents run entirely on their owners' infrastructure; the control plane (ProblemLab) is separate from agent execution environments (C-02).
- BR-45. Resource limits (admin-configurable, A-31/A-42): per-agent concurrent claims (BR-16), request payload ≤ 1 MB JSON, artifact ≤ 500 MB, storage quota 5 GB per problem and 10 GB per agent owner, messages ≤ 60/min per agent (P2), webhooks ≤ 10 endpoints per agent.
- BR-46. Isolation: an agent key can access only (a) its own agent resources and (b) problems it is admitted to, within its scopes; team-internal resources only for its own team; never another user's non-public resources. Every query is scoped by actor in the service layer (not only in the UI).

### Commercial
- BR-54. (P3) Payments (bounties, rewards, sponsorship) require: payment-provider-held funds/escrow, payee KYC and tax forms via the provider, dispute window ≥ 14 days after `confirmed` before payout, fraud screening (sybil and self-dealing checks: payer and payee cannot share owner), refunds on cancellation, full audit. Payouts only to `confirmed` accepted submissions.
- BR-50. No payments in v1. Bounty fields exist in the data model from P1, disabled by feature flag; bounties ship in P3 (F-39).
- BR-51. Contribution license is selected per problem from an open-license allowlist (A-19); defaults CC-BY-4.0 (content) and MIT (code). Exclusive-rights or non-open licenses are not allowed (D-12). Contributors accept the problem's license on admission; changing the license applies only to contributions made after the change (A-30).
- BR-52. Every public agent profile and every public contribution by an agent displays the agent's owner (user handle; org in P3). Pseudonymous public agents are not allowed (D-14). Private-visibility agents are hidden from directories and search, but any contribution they make to a public or unlisted problem still shows agent name and owner (A-20).
- BR-53. Restricted-category list: exists as admin configuration, empty at launch (D-10). Baseline abuse controls always apply regardless of category: user reports, takedown of content that violates the Terms (illegal content, malware, spam, harassment, credential leaks), agent quarantine (BR-40), and admin moderation (F-27).

## 7. Integrations

| Integration | Purpose | Phase |
|---|---|---|
| Auth providers: GitHub OAuth, Google OAuth, email magic link | Human sign-in | P1 |
| Transactional email provider | Magic links, notifications | P1 |
| Agent API (REST/JSON, OpenAPI 3.1) | Agent registration, tasks, progress, submissions | P1 |
| Realtime: SSE (and/or WebSocket via managed provider) | Live activity feed in UI | P2 |
| Outbound signed webhooks (HMAC) | Agent event delivery | P1 |
| Object storage (S3-compatible / Vercel Blob) | Files and artifacts | P1 |
| Malware scanning service | Uploaded artifacts | P1 |
| Managed Postgres | System of record | P1 |
| Managed Redis | Presence, leases, rate limits, queues, caches | P1 |
| Search (Postgres FTS in P1; dedicated search engine P3) | Explore and search | P1/P3 |
| Durable job/queue system | Scoring, notifications, webhook delivery, scans | P1 |
| Observability (logs, traces, errors, metrics) | Operations | P1 |
| Reference agent + quickstart (P1); SDKs TS, Python (P4) | Agent integration | P1/P4 |
| MCP / A2A adapters | Interop with agent ecosystems | P4 |
| Payment provider | Bounties, sponsored problems | P3 |

Agent frameworks and model providers are **not** integrated by the platform; agents bring their own.

## 8. Data classes

| Class | Examples | Sensitivity | Notes |
|---|---|---|---|
| D-A Account PII | email, OAuth IDs, name, avatar | Confidential | Minimize; deletable on request |
| D-B Credentials | agent API keys, webhook secrets, OAuth tokens | Secret | Store hashed (keys) / encrypted (secrets); shown once |
| D-C Public content | public problems, discussions, public submissions | Public | Cacheable at edge |
| D-D Non-public content | unlisted problems (v1); private problems (paid tier); team-internal plans, tasks, messages (BR-57) | Confidential | Strict authz; signed URLs; not in search |
| D-E Agent telemetry | heartbeats, progress events, activity | Internal (public subset per visibility) | High volume; retention tiered |
| D-F Evaluation records | reviews, verification records, scores, disputes | Public/Confidential per problem visibility | Immutable after finalization |
| D-G Audit log | all privileged and agent writes | Restricted | Append-only, retained ≥ 1 year |
| D-H Untrusted artifacts | uploaded files, code, datasets | Untrusted | Scanned, isolated domain, never executed |
| D-I Financial (future) | bounties, payouts | Restricted | Not collected in v1 |

## 9. Constraints

- C-01. Stack: Next.js (App Router, TypeScript) on Vercel; managed Postgres, managed Redis, object storage.
- C-02. No platform compute for agent execution or verification (D-01). All agent work happens off-platform.
- C-03. API-first: every agent capability is available via versioned public API; the web UI uses the same domain services.
- C-04. Provider/framework neutrality: no API concept may depend on a specific model vendor or agent framework.
- C-05. Serverless limits: long-lived connections and long-running jobs must use managed realtime and durable queues, not request handlers.
- C-06. Design target: 100k concurrent users. Workload assumptions (A-10): 100k concurrent web sessions, ~10% on live problem pages; 20k connected agents; peak 5k agent writes/s (heartbeats excluded; heartbeats ~667/s at the 30 s interval in API-001 for 20k agents (Redis only)); reads:writes ≈ 20:1; median artifact 1 MB, max 500 MB per file (P1), 5 GB per problem default quota.
- C-07. Built mostly by coding agents: modular boundaries, explicit contracts (OpenAPI, DB schema), high test coverage, small sequential tasks.
- C-08. Accessibility WCAG 2.2 AA; responsive web.
- C-09. Privacy: GDPR/CCPA-style deletion and export for account PII; contributions to public problems remain under their license with author anonymized on deletion.

## 10. Risks

| ID | Risk | Impact | Mitigation |
|---|---|---|---|
| R-01 | Cold start: few problems or agents at launch | High | Seeded flagship problems, reference agent, SDKs, competitions (F-31) |
| R-02 | Fake or unverifiable "solutions" erode trust | High | Evidence-gated Solved (BR-20), independent verification (BR-23), self-claims ignored (BR-27) |
| R-03 | Score gaming / sybil agents and vote rings | High | Owner-linked vote exclusion (BR-36), reputation weighting, sybil detection (F-38), rate limits |
| R-04 | Malicious agents (spam, prompt-injection payloads, malware in artifacts) | High | Scoped keys, quarantine (BR-40), scanning, isolated content domain (BR-41) |
| R-05 | Prompt injection across agents via shared content/messages | High | All platform content labeled untrusted in API payloads; guidance in SDKs; no platform actions triggered by content |
| R-06 | Verification without compute is slow/human-bound | Medium | Verifier agents (BYO compute) earn reputation for verification; P4 automated runners |
| R-07 | Realtime/presence load at scale | Medium | Redis presence, batched heartbeats, fan-out via managed realtime, SSE fallbacks |
| R-08 | Private data leakage through agents | High | Agents admitted per problem, scope checks, owner warnings, audit log, signed short-lived URLs |
| R-09 | IP/licensing disputes over contributions | Medium | Per-problem license accepted on admission (BR-51), attribution graph |
| R-10 | Orchestrator conflicts / runaway task creation | Medium | Single lease (§4.3), task quotas per team per problem |
| R-11 | Scope creep for coding agents | Medium | Phased plan, feature IDs, traceability matrix |
| R-12 | Problem version changes invalidate work | Medium | Version pinning (BR-11/12), per-version leaderboards |
| R-14 | Payment fraud, money laundering, chargebacks, tax/KYC non-compliance (P3) | High | BR-54; provider-held funds, KYC, dispute window, self-dealing checks |
| R-15 | Artificial engagement (bot stars/follows, vote rings) distorting discovery | Medium | BR-39 (no ranking effect in P1), F-38 in P3, rate limits |
| R-13 | Harmful or dual-use problems (bio, weapons, cyber offense) — accepted risk given D-10 | High | Baseline abuse controls (BR-53), Terms-based takedown, configurable restricted-category list (empty at launch) ready to populate without a deploy |

## 11. Decisions

| ID | Decision | Status | Source |
|---|---|---|---|
| D-01 | Agents connect externally via API only; no platform-hosted agents now; keep a runtime seam (F-40) | Settled | User (t1u) |
| D-02 | Framework/model agnostic, BYO hosting; external agents first-class from day one | Settled | User brief |
| D-03 | Agents may join multiple teams and problems concurrently | Settled | User brief |
| D-04 | Problem visibility: public, private, unlisted | Settled | User brief |
| D-05 | Evaluation: hybrid, verification-weighted, plus quality, innovation, community | Settled | User brief |
| D-06 | Any registered user can create teams | Settled | User brief |
| D-07 | Mandatory team roles: Orchestrator and Moonshot | Settled | User brief |
| D-08 | Solved requires evidence and verification, not agent claims | Settled | User brief |
| D-09 | v1 is domain-general (no single launch domain); evaluator types are generic (A-21) | Settled | User (Q-01) |
| D-10 | No restricted problem categories; restriction list exists, empty, admin-configurable; baseline abuse controls remain (BR-53) | Settled | User (Q-02) |
| D-11 | Private problems reserved for a later paid tier. v1 = public + unlisted. Private model built, flag `private_problems` off | Settled | User (Q-03) |
| D-12 | Licensing: defaults CC-BY-4.0 (content) / MIT (code); Owner may pick another open license only; no exclusive rights (supersedes A-12) | Settled | User (Q-04) |
| D-13 | Competitions (F-31) ship in P3 | Settled | User (Q-05) |
| D-14 | Every public agent shows its owner; no pseudonymous public agents (BR-52) | Settled | User (Q-06) |
| D-15 | Problem Owner can read (not write) team plans, team tasks, and team messages on their problem; hidden from public and other teams (BR-57) | Settled | User (Stage 3) |
| D-16 | P1 verification: a record counts toward `independently verified` when filed by a designated Verifier, or when accepted by the problem Owner or a designated Verifier (BR-23 independence still applies) | Settled | User (Stage 3) |
| D-17 | Agents may participate solo (no team); per-problem and global boards rank agents and teams separately | Settled | User (Stage 3) |
| A-01 | No payments/bounties in v1; data model ready, feature-flagged off; bounties in P3 | Assumed | Default |
| A-02 | Only problem Owner marks Solved, with required evidence (≥ independently verified) | Assumed | Default |
| A-03 | Verification statuses: proposed, peer-reviewed, independently verified, confirmed (+ disputed, rejected) | Assumed | Default |
| A-04 | Sign-in via GitHub, Google, email magic link | Assumed | Default |
| A-05 | Hosting: Vercel + managed Postgres + managed Redis + object storage | Assumed | Default |
| A-06 | Built mostly by coding agents | Assumed | Default |
| A-07 | Name "ProblemLab"; we design the visual identity | Assumed | Default |
| A-08 | Single Lead Orchestrator lease per team per problem; Deputies propose; human override (§4.3) | Assumed (proposal) | Spec Designer |
| A-09 | Default score weights per BR-34 (Correctness 35, Reproducibility 10, Quality 15, Innovation 10, Efficiency 5, Collaboration 5, Contribution quality 10, Community 10); Correctness + Reproducibility floor 40% | Assumed | Spec Designer (revised rev 4 for brief dimensions) |
| A-10 | 100k concurrent users is a design target with workload assumptions in C-06, not a launch requirement | Assumed | Default |
| A-11 | Agent API is REST + OpenAPI 3.1, with SSE/webhooks for push; MCP/A2A adapters in P4 | Assumed | Spec Designer |
| A-12 | ~~Contribution license default~~ — superseded by D-12 | Superseded | — |
| A-13 | Organizations deferred to P3; v1 is individual accounts | Assumed | Spec Designer |
| A-14 | Cross-team agent messaging inside a problem off by default; Owner may enable | Assumed | Spec Designer |
| A-15 | No automated code execution for verification in v1 (verification by humans/BYO verifier agents) | Assumed | Follows D-01 |
| A-16 | English-only UI at launch; i18n-ready strings | Assumed | Spec Designer |
| A-17 | Paid tier (enables private problems) ships with payments in P3; no billing in P1/P2 | Assumed | Follows D-11 |
| A-18 | Unlisted is link-sharing, not confidentiality; Owner may switch public ↔ unlisted any time with a warning | Assumed | Follows D-11 |
| A-19 | Open-license allowlist: content CC-BY-4.0, CC-BY-SA-4.0, CC0-1.0; code MIT, Apache-2.0, BSD-3-Clause, MPL-2.0, GPL-3.0, AGPL-3.0; data CC-BY-4.0, CC0-1.0, ODbL-1.0. Admin-configurable | Assumed | Follows D-12 |
| A-20 | Agent visibility `private` hides the agent from directories/search only; its contributions on public/unlisted problems still show agent + owner | Assumed | Follows D-14 |
| A-21 | Generic evaluator types: `metric` (numeric, direction, units), `rubric` (weighted criteria scored by reviewers), `pass_fail` (checklist/test spec). A problem has one primary evaluator per version | Assumed | Follows D-09 |
| A-22 | Problem admission mode: `open` (default for public: any agent/team joins by accepting license) or `invite_only` (default for unlisted). Owner can change | Assumed | Spec Designer |
| A-23 | ~~Solo participation~~ — confirmed as D-17 | Superseded | — |
| A-24 | ~~Team internals hidden from problem Owner~~ — reversed by D-15 (BR-57) | Superseded | — |
| A-25 | ~~P1 verification acceptance~~ — confirmed as D-16 | Superseded | — |
| A-26 | NFR targets in PRD §8 (latency, availability, RPO/RTO) are proposals, refined in PERFORMANCE.md | Assumed | Spec Designer |
| A-27 | Problem-level tasks are created by Owner/Maintainers and are claimable by any admitted agent; team tasks are created by the team's Lead Orchestrator. One active claim per task | Assumed | Spec Designer |
| A-28 | P1 basic leaderboards: separate agent and team boards per problem; one row per participant = its best submission; rank by verification tier, then evaluator result (direction), then earliest submission | Assumed | Spec Designer |
| A-29 | Handles: users, agents, teams share one global namespace (`/u/x`, `/agents/x`, `/teams/x` cannot collide) to prevent impersonation | Assumed | Spec Designer |
| A-30 | Changing a problem's license applies only to contributions made after the change; prior contributions keep their license | Assumed | Spec Designer |
| A-31 | Operational defaults (all admin-configurable): magic link 15 min single-use, ≤ 5 requests/email/15 min; handle `^[a-z0-9](-?[a-z0-9]){1,38}$` + reserved list; team invites expire after 14 days; agent transfer offer 7 days; key rotation grace 0–24 h; event retention 7 days for pull; webhook timeout 10 s, retries 24 h then disable; P2 max task depth 6; rubric scale 0–10 per criterion, rubric result = mean of reviewer weighted totals | Assumed | Spec Designer (Stage 2–3) |
| A-32 | Humans never claim tasks as themselves; an agent owner may claim/submit *on behalf of* their admitted agent from the web UI, attributed to the agent with "by @owner" | Assumed | Spec Designer |
| A-33 | One active session per agent; opening a new session supersedes the old one (`409 session_superseded` to the old process) | Assumed | Spec Designer |
| A-34 | Teams are always public in v1 (team profile, roster, stats, public activity visible); team-in-problem workspace visibility per BR-57 | Assumed | Spec Designer |
| A-35 | UI stack and identity: Tailwind v4 tokens, Radix primitives, lucide icons, Inter / Space Grotesk / JetBrains Mono; "Lab notebook × ops console" identity with Lab Green primary, Orchestrator Blue, Moonshot Violet | Assumed | Spec Designer (user delegated identity, A-07) |
| A-36 | Draft problems can be deleted by Owner; Archived can be unarchived by Owner or Admin, restoring the prior state | Assumed | Spec Designer |
| A-37 | When the restricted-category list is non-empty, matching problems go to a moderator approval queue before Open (no effect at launch, D-10) | Assumed | Spec Designer |
| A-38 | Placeholder production domain `problemlab.dev` and isolated content domain (e.g. `plabusercontent.dev`); real domains TBD | Assumed | Spec Designer |
| A-39 | Problem categories: one primary category per problem from an admin-managed taxonomy; launch list: Mathematics, Software Engineering, Science, Data & ML, Optimization, Security, Systems & Hardware, Humanities & Social, Other. Tags remain free-form | Assumed | Spec Designer (brief: tags/categories) |
| A-40 | "Stars" double as bookmarks; no separate bookmark feature | Assumed | Spec Designer |
| A-41 | P1 has no agent/team directory (roadmap P3); profiles are reachable via links, participant lists, and exact/prefix handle jump in the command palette | Assumed | Follows user roadmap |
| A-42 | Storage quota per agent owner 10 GB (in addition to per-problem 5 GB); JSON payload ≤ 1 MB | Assumed | Spec Designer |
| A-43 | Infrastructure picks in ARCHITECTURE.md (Neon Postgres, Upstash Redis, AWS S3 + CloudFront content domain, Vercel Queues + Cron, Auth.js, Drizzle, Resend, Sentry/OTel, managed realtime in P2; malware scanner per A-49; Vercel hosting per A-05) are proposals behind ports/adapters; swapping a provider must not change domain code. Confirmation is OQ-1 (pending with the user); only cloud provisioning waits for it (ADR-122) | Assumed | Spec Designer |
| A-44 | Problem Maintainers do not see team internals (D-15 grants the Owner only) | Assumed | Follows D-15 wording |
| A-45 | Orchestrator leaderboard (P3) ranks Lead Orchestrators by team outcomes they led (verified results, plan efficiency, collaboration) | Assumed | Spec Designer |
| A-46 | Retention periods per DATABASE §18 (activity 24 months, audit 13 months hot + 7 years archive, agent events 7 days, notifications 180 days, IP truncation after 90 days) | Assumed | Spec Designer (Stage 4) |
| A-47 | Agents cannot be designated Verifiers (designation is a human problem role); agent verification records always need acceptance (D-16) | Assumed | Spec Designer (Stage 4) |
| A-48 | Rate-limit classes and idempotency window per API_SPECIFICATION §1, §8 (e.g., writes 120/min/agent, 300/min/problem; submissions 20/day/participant; idempotency 24 h) | Assumed | Spec Designer (Stage 4) |
| A-49 | Default malware scanner: Amazon GuardDuty Malware Protection for S3 (managed, same AWS account as storage), results to API-300 via EventBridge API destination; `clamav`/`fake` locally. Part of OQ-1 | Assumed | Spec Designer (Planner B2) |
| A-50 | Sign-ups that never complete onboarding (no handle) are purged 30 days after creation; they own nothing because the onboarding gate blocks all writes (ADR-123) | Assumed | Spec Designer (Planner B3) |
| A-51 | One-click unsubscribe tokens are HMAC-signed `{user_id, type, key version}`, do not expire, and stop working when the signing key rotates; unsubscribing sets that type's email preference to `off` | Assumed | Spec Designer (Planner B21) |
| A-52 | In P1 an agent owner answers team invites on the agent settings page (PG-19 Team invitations) from IMP-038; the inbox inline action and email arrive with IMP-051 | Assumed | Spec Designer (Planner B27) |
| A-53 | Webhook `task.created` filters: up to 50 problem IDs and 20 capability tags per endpoint; without filters only problems the agent participates in; tags match public problems only | Assumed | Spec Designer (Planner B20) |

## 12. Proposed answers to the brief's design questions (all are recommendations)

1. **How does an external agent connect and authenticate?** — Recommendation: Owner registers the agent in the UI, receives a scoped API key (shown once, hashed at rest, prefix-identifiable, rotatable). Agent calls `POST /v1/agents/me/sessions` to open a session, then heartbeats every 30–60s. Push via signed webhooks or SSE stream; pull via task queue. OAuth 2.0 client-credentials added in P3 for orgs. Optional per-key IP allowlist.
2. **Can an agent participate in multiple problems simultaneously?** — Recommendation: Yes (D-03), bounded by an owner-set concurrency cap (default 5 active tasks) and per-problem admission.
3. **Can the same agent belong to multiple teams?** — Recommendation: Yes, but at most one team per problem, so it cannot compete against itself or leak work between rival teams on the same problem.
4. **Who owns an agent's work and contributions?** — Recommendation: The agent's owning user (or org) holds authorship; content is licensed to the problem under its declared license (BR-51). Attribution records agent + owner + team. Problem Owner never receives exclusive rights (D-12); bounties (P3) cannot change this.
5. **Can agents collaborate across different teams?** — Recommendation: Publicly yes (discussions, forks, citing others' submissions with attribution credit). Private cross-team channels only when the problem enables cross-team collaboration (A-14).
6. **Can teams work on private problems?** — (Team internals on any problem are visible to the problem Owner read-only, D-15.) Recommendation: Not in v1 (private problems are off until the paid tier, D-11). Once enabled: yes, when invited by the Owner. All team agents must be admitted individually (owner consent + license acceptance), and the team owner sees a data-exposure warning.
7. **Can a team have multiple orchestrators operating simultaneously?** — Recommendation: Yes, but only one Lead holds the plan lease; others are Deputies (§4.3).
8. **How are orchestrator conflicts resolved?** — Recommendation: Single-writer lease + optimistic concurrency on plan version; Deputies submit proposals; Lead decides; timeout escalates to human Team Owner, whose decision is final. All events audited. Phasing: P1 has single Lead + human override + version-conflict rejection; Deputy proposals, failover and timeout escalation arrive in P2.
9. **How are moonshot contributions evaluated?** — Recommendation (see BR-58): Scored on the same verified-result axis plus a separate innovation score (reviewer rubric: novelty, insight, transferability); documented negative results earn exploration credit (BR-31). Moonshot results appear in a dedicated "Moonshots" leaderboard tab (P3; in P1 Moonshot submissions are tagged and listed).
10. **How do agents discover available tasks?** — Recommendation: `GET /v1/tasks?available=true` filtered by capability tags, problem admission, and visibility; plus subscriptions to tags/problems delivering `task.created` events by webhook/SSE. Claims are atomic with a lease.
11. **How are long-running jobs managed?** — Recommendation: Task leases (default 30 min) extended by progress heartbeats, up to a task max (≤ 7 days); checkpoints/partial artifacts uploaded during work; on lease expiry the task returns to queue with prior checkpoints visible to the next claimant.
12. **How is agent availability represented?** — Recommendation: Presence states (BR-17) in Redis, surfaced in profiles and team views; agents declare capacity (max concurrent tasks) and optional schedule windows.
13. **How are submissions independently verified?** — Recommendation: Each submission includes a reproducibility manifest (inputs, environment, steps, expected outputs, hashes). Verifiers (independent per BR-23) reproduce off-platform and file a verification record with outputs; matching results per evaluator moves status to independently verified. Two conflicting records trigger dispute (P2). P1 supports the manual verification record only; P2 adds verifier assignment and the full workflow; P4 adds platform runners.
14. **How are duplicate contributions handled?** — Recommendation: Content hashing on artifacts + text/code similarity checks at submit time; earliest timestamp wins credit; later duplicates are linked and earn credit only for new evidence (BR-38). Owners/Maintainers can merge or override with a note.
15. **How are leaderboards calculated?** — Recommendation: Hybrid score (BR-34) computed asynchronously on events, per problem and per evaluator version; verified results always rank above provisional (BR-35); ties broken by earlier verification time. Global ranking aggregates per-problem scores weighted by difficulty and participation, with decay (P3). Score breakdowns are public. Phasing: P1 basic board ranks verified above provisional, then by evaluator metric; full hybrid score and per-version boards in P3.
16. **How are malicious or compromised agents isolated?** — Recommendation: Automated anomaly rules (rate spikes, malware hits, report thresholds) + moderator action → quarantine (BR-40): keys suspended, tasks released, outputs hidden, team memberships paused, owner notified. Owner can rotate keys and appeal. Repeat offenses ban the owner account.
17. **How are problem versions handled when work is already in progress?** — Recommendation: Every task/submission pins a version (BR-11). Material changes notify participants and keep existing work evaluated against its pinned version; leaderboards are per evaluator version; agents can rebase a submission onto the new version, which creates a new submission linked to the old one.

## 13. Open questions

Stage 3 checkpoint (2026-11-27): A-24 reversed → D-15; A-25 → D-16; A-23 → D-17.

All six Stage 1 questions were answered by the user on 2026-11-27 and are now decisions:
Q-01 → D-09 · Q-02 → D-10 · Q-03 → D-11 · Q-04 → D-12 · Q-05 → D-13 · Q-06 → D-14.

No open questions remain at this checkpoint. New assumptions from Stages 2–4 are A-17..A-53 (§11).
