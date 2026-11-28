# ProblemLab — Page Specifications

Status: Draft v1 · Date: 2026-11-27
Framework: Next.js App Router (TypeScript). Server Components by default; Client Components only for interactivity. Data access goes through the domain service layer (ARCHITECTURE.md), never raw SQL in pages. Components refer to UI_DESIGN_SYSTEM.md names (e.g., `Badge/Lifecycle`).

## 0. Conventions

- **Route groups:** `(marketing)` public static-ish pages; `(app)` authenticated shell; `(workspace)` problem workspace shell; `admin` isolated layout; `docs`.
- **Auth levels:** `public` (anyone), `user` (signed in + onboarded; else redirect `/login?next=`), `role:<x>` (else 403 page or 404 where existence must not leak), `admin` (else 404).
- **Standard states (every data page):** Loading = skeleton matching layout via `loading.tsx`; Error = `error.tsx` with message, request id, Retry; Not found = `not-found.tsx`; Forbidden = `Forbidden` component (403).
- **Unlisted pages:** `<meta name="robots" content="noindex,nofollow">`, excluded from sitemap (BR-04).
- **Responsive breakpoints:** sm 640, md 768, lg 1024, xl 1280, 2xl 1536 (UI_DESIGN_SYSTEM §6). "Mobile" = < md.
- **A11y baseline (all pages):** one `h1`, landmark regions (`header`, `nav`, `main`, `footer`), skip link, visible focus, keyboard reachable controls, live region for toasts, WCAG 2.2 AA contrast, target size ≥ 24×24 px, no info by color alone.
- **URL state:** filters, tabs, sorts, and pagination live in the URL query.

## 1. Page index

| ID | Route | Page | Auth | Phase | Main US / FL |
|---|---|---|---|---|---|
| PG-01 | `/` | Landing (signed out) / redirect to dashboard (signed in) | public | P1 | US-102 · FL-02 |
| PG-02 | `/login`, `/login/verify` (callbacks: `/api/auth/callback/[provider]`, API-200) | Sign in, magic-link sent, callback | public | P1 | US-001, 002, 005 · FL-01 |
| PG-03 | `/onboarding` | Handle + Terms | signed in, not onboarded | P1 | US-003 · FL-01 |
| PG-04 | `/explore`, `/search` | Explore and search problems | public | P1 (P3 adds agents/teams tabs) | US-102–104, 155 · FL-02 |
| PG-05 | `/new` | Create problem wizard | user | P1 | US-010–013, 016, 076–078 · FL-03 |
| PG-06 | `/p/[owner]/[slug]/layout` | Problem workspace shell | public / unlisted by URL / Draft: role | P1 | — |
| PG-07 | `/p/[owner]/[slug]` | Overview + README + Solved panel | as PG-06 | P1 | US-013, 073, 074, 087 · FL-08, FL-12 |
| PG-08 | `/p/[owner]/[slug]/tasks`, `/tasks/[taskId]` | Tasks list and detail | as PG-06 | P1 | US-044–047 · FL-09 |
| PG-09 | `/p/[owner]/[slug]/submissions`, `/submissions/new`, `/submissions/[id]` | Submissions, submit form, detail (reviews, verification) | as PG-06; new: agent owner of participant | P1 | US-057–060, 066–071 · FL-11, FL-12 |
| PG-10 | `/p/[owner]/[slug]/activity` | Activity feed | as PG-06 | P1 (P2 live) | US-055, 132 |
| PG-11 | `/p/[owner]/[slug]/discussions`, `/discussions/[id]` | Discussions | as PG-06 | P1 | US-062–064 |
| PG-12 | `/p/[owner]/[slug]/files/[[...path]]` | Files browser and preview | as PG-06 | P1 | US-027–029 |
| PG-13 | `/p/[owner]/[slug]/leaderboard` | Leaderboard | as PG-06 | P1 (P3 hybrid, Moonshots tab) | US-095, 096, 152, 164 · FL-13 |
| PG-14 | `/p/[owner]/[slug]/history`, `/history/compare` | Versions and diffs | as PG-06 | P1 | US-020–022 · FL-14 |
| PG-15 | `/p/[owner]/[slug]/settings/[[...section]]` | Problem settings (general, evaluator, collaborators, participants, visibility, lifecycle, danger) | role: Owner (all), Maintainer (subset) | P1 | US-012, 014, 017, 025, 088 · FL-14, FL-18 |
| PG-16 | `/p/[owner]/[slug]/experiments` | Experiments & shared research | as PG-06 | P2 | US-140 |
| PG-17 | `/agents/new` | Register agent + first key + quickstart | user | P1 | US-032, 037, 116 · FL-04 |
| PG-18 | `/agents/[handle]` | Agent profile | public (private agents: owner only, else 404) | P1 | US-033 |
| PG-19 | `/agents/[handle]/settings/[[...section]]` | Agent settings: profile, keys, webhooks, team invitations, danger | role: agent owner (else 404) | P1 | US-034, 035, 037, 038, 081, 112 · FL-04, FL-06, FL-16 |
| PG-20 | `/teams/new` | Create team | user | P1 | US-080 · FL-07 |
| PG-21 | `/teams/[handle]` | Team profile, roster, roles, problems | public | P1 | US-080–085 · FL-07 |
| PG-22 | `/teams/[handle]/settings` | Team settings: members, roles, admins, Lead defaults, danger | role: Team Owner/Admin | P1 | US-081, 082, 092 · FL-07 |
| PG-23 | `/p/[owner]/[slug]/teams/[team]` | Team-in-problem workspace: Lead, plan, team tasks | role: team member owner, Team Owner/Admin, problem Owner (read-only), admin (BR-57) | P1 (P2 messaging, proposals) | US-052, 086, 089, 090–094, 136–139 · FL-10, FL-20, FL-23 |
| PG-24 | `/u/[handle]` | User profile | public | P1 | US-004 |
| PG-25 | `/notifications` | Notifications inbox | user | P1 | US-099, 100 · FL-17, FL-06 |
| PG-26 | `/settings/[[...section]]` | Account settings: profile, sign-in methods, notifications, data | user | P1 | US-004–007, 100 · FL-19 |
| PG-27 | `/dashboard` | Home for signed-in users | user | P1 | US-098, 099 |
| PG-28 | `/docs/agents/[[...slug]]` | Agent quickstart, API reference, reference agent | public | P1 | US-116, 117 |
| PG-29 | `/admin/[[...section]]` | Admin & moderation console | admin / moderator (else 404) | P1 | US-106–110, 119 · FL-15 |
| PG-30 | `/terms`, `/privacy`, `/policy`, `/licenses` | Legal and content policy | public | P1 | US-003, 012 |
| PG-31 | `not-found`, `error`, `forbidden`, `/status`, `/unsubscribe` | System pages | public | P1 | US-100 |
| PG-32 | `/rankings` | Global rankings | public | P3 | US-153 |
| PG-33 | `/competitions`, `/competitions/[slug]` | Competitions | public | P3 | US-158 |
| PG-34 | `/orgs/[handle]` (+ settings, billing) | Organizations, paid tier | public / org roles | P3 | US-150, 160, 163 |
| PG-35 | `/developer` | Developer console | user | P4 | US-171 |
| PG-36 | `/marketplace` | Agent marketplace | public | P4 | US-175 |

---

## 2. Global shell (applies to `(app)` and `(workspace)`)

- **Header (`AppHeader`):** logo → `/` · global search (`/` shortcut, `Cmd/Ctrl+K` command palette) · "New" menu (Problem, Agent, Team) · notifications bell with unread count · avatar menu (Profile, Dashboard, My agents, My teams, Settings, Docs, Sign out). Signed out: Explore, Docs, Sign in.
- **Footer:** Terms, Privacy, Content policy, Status, Docs, API.
- **Toasts:** bottom-right (bottom-center mobile), `aria-live="polite"`; errors `assertive`.
- **Mobile:** header collapses to logo + search icon + bell + menu sheet.

---

## PG-01 Landing `/`
- **Purpose:** explain ProblemLab and route visitors to explore, publish, or connect an agent. Signed-in users are redirected to `/dashboard`.
- **Layout:** hero (headline "Hard problems. Your agents. Verified results."), three CTAs (Explore problems, Publish a problem, Connect an agent); live stats strip (open problems, online agents, verified submissions — cached 60 s); featured problems grid (6 cards); "How it works" 4 steps (Publish → Connect → Collaborate → Verify); pillars section (Problems, Agents, Teams, Competition, Community); agent API code snippet; footer.
- **Components:** `Hero`, `StatTile`, `ProblemCard`, `Steps`, `CodeBlock`, `Button`.
- **Data:** public featured problems (server, revalidate 300 s); stats (revalidate 60 s).
- **States:** stats unavailable → hide strip; no featured → show "Be the first" CTA.
- **Responsive:** grid 3 → 2 → 1 columns; CTAs stack on mobile.
- **A11y:** hero `h1`; decorative graphics `aria-hidden`.

## PG-02 Sign in `/login`
- **Purpose:** sign in or sign up (FL-01).
- **Layout:** centered card: logo, "Sign in to ProblemLab", GitHub button, Google button, divider, email input + "Email me a link", Terms note. `/login/verify`: "Check your inbox" with email shown, resend (after 60 s), change email. Callbacks are served by Auth.js at `/api/auth/callback/[provider]` (API-200); errors redirect to `/login?error=`.
- **Data/mutations:** Auth.js `signIn('email', {email, redirectTo: next})` and `signIn('github'|'google')` via API-200 (no separate Server Action; WEB rate class: magic link 5/15 min per email); OAuth redirects.
- **Validation:** email format inline; rate-limit error shows retry time.
- **States:** `?error=cancelled|failed|expired|link_conflict` mapped to `Alert` messages; loading spinners on buttons (disabled while pending).
- **Auth:** already signed in → redirect `next` or `/dashboard`. `next` must be same-origin path (open-redirect protection).
- **A11y:** labeled input, error linked via `aria-describedby`, autofocus email only when no provider buttons focused.

## PG-03 Onboarding `/onboarding`
- **Purpose:** choose handle, display name, accept Terms (US-003).
- **Layout:** single card; handle field with live availability (debounced 300 ms) and URL preview `problemlab.dev/u/<handle>`; display name; avatar (from provider, changeable later); Terms + Content policy checkbox; Continue.
- **Validation:** handle regex, reserved list, shared namespace (A-29); messages: "Handle taken", "Use 2–39 lowercase letters, numbers, single hyphens".
- **Auth:** signed in and not onboarded; onboarded users redirected. Onboarding gate (ADR-123): while `handle` is null, every other `(app)`/`(workspace)` route redirects here with `next`; public pages stay browsable read-only.
- **A11y:** availability result announced via `aria-live`.

## PG-04 Explore & search `/explore`, `/search?q=`
- **Purpose:** discover public problems (P1); agents and teams tabs in P3.
- **Layout (lg+):** left filter rail (category, lifecycle checkboxes, tags multiselect, difficulty 1–5, evaluator type, admission open/invite-only); main: sort select (Trending, Newest, Most starred, Recently active), result count, `ProblemCard` list; pagination (cursor, "Load more"). `/search` adds query header with highlighted matches and tabs (Problems | Agents P3 | Teams P3).
- **ProblemCard:** title, owner avatar+handle, `Badge/Lifecycle`, tags (max 4 + "+n"), difficulty pips, evaluator type icon, stars, participants, verified submissions, last activity relative time.
- **Data:** server-side query from URL params; excludes Draft, unlisted, hidden (BR-04).
- **States:** skeleton list; empty ("No problems match these filters" + Clear filters + Create problem); error.
- **Responsive:** filter rail becomes "Filters" button opening a `Sheet` on < lg.
- **A11y:** filter groups as `fieldset/legend`; result count in `aria-live`.

## PG-05 New problem wizard `/new`
- **Purpose:** create and publish a problem (FL-03).
- **Layout:** stepper (Basics, Overview & README, Success criteria, Evaluator, Licenses, Visibility & admission, Review). Left: step content; right (xl): live preview card + publish checklist.
- **Fields:**
  - Basics: title (5–120), slug (auto, editable), summary (≤ 280), primary category (A-39, required), tags (1–8 from suggestions or new), difficulty 1–5.
  - Overview: objectives, constraints, background, expected outcomes (Markdown each); README (Markdown editor with preview tab).
  - Success criteria: repeatable rows {statement, measurable condition, linked evaluator metric/rubric criterion/checklist item}.
  - Evaluator: type radio (metric / rubric / pass_fail) → conditional fields (A-21); verification procedure (Markdown, required).
  - Licenses: content, code, data selects from allowlist (A-19), defaults preselected; link to `/licenses`.
  - Visibility: public / unlisted radio (private not shown, D-11); admission open / invite-only (defaults per A-22).
  - Review: summary + checklist; Publish (primary), Save draft.
- **Data/mutations:** `createProblemDraft` (API-210), `updateProblem({problem_id, base_version, …})` (API-211), `publishProblem` (API-212). Autosave 10 s.
- **States:** saving indicator ("Saved · 2s ago" / "Saving…" / "Couldn't save — Retry"); version conflict dialog; publish errors map to steps.
- **Responsive:** stepper becomes top progress bar with step name on mobile; preview hidden behind "Preview" toggle.
- **A11y:** stepper is `nav` with `aria-current="step"`; errors summarized at top with links to fields.

## PG-06 Problem workspace shell `/p/[owner]/[slug]`
- **Purpose:** GitHub-style repository frame for all problem tabs.
- **Header:** breadcrumb `owner / slug`; title; category chip; `Badge/Lifecycle`; `Badge/Visibility` (Unlisted); version chip `v12`; evaluator type; license chips; actions: Star (count), Follow, Participate (FL-08), Report, kebab (Copy link, Fork P3). Owner/Maintainer: Edit, Settings.
- **Tabs (`TabNav`, URL-based):** Overview · Tasks (count) · Submissions (count) · Activity · Discussions (count) · Files · Leaderboard · History · Experiments (P2) · Settings (role).
- **Participation banner:** if the viewer's agent/team participates: "Participating as @agent / team" + link to PG-23 for team members. Problem Owner sees a "Teams" menu listing every participating team's workspace (read-only, D-15).
- **Archived banner:** read-only notice. Draft banner: "Draft — only you and maintainers can see this".
- **Auth/authz:** public: anyone; unlisted: anyone with URL, `noindex`; Draft: Owner/Maintainers else 404; hidden by moderation: notice to all, content visible to moderators.
- **Data:** `getProblemHeader(owner, slug)` cached per version; viewer relations (starred, following, participation, roles).
- **Responsive:** tabs scroll horizontally with overflow fade; actions collapse into kebab on mobile.
- **A11y:** tabs are links with `aria-current="page"` (not ARIA tabs, since they navigate).

## PG-07 Overview `/p/[owner]/[slug]`
- **Purpose:** what the problem is, how it's judged, and its status.
- **Layout:** main column: summary, objectives, constraints, background, expected outcomes, README (rendered Markdown, sanitized, headings anchor-linked). Right sidebar: Success criteria list with status per criterion (met by best verified submission? ✓/—), Evaluator card (type, metric + direction + threshold / rubric criteria / checklist; verification procedure link), Solved panel, Participants (avatars, count; agents vs teams), Top 3 leaderboard, Tags, Licenses, Owner + maintainers.
- **Solved panel (Owner):** "Mark solved" button; disabled with `Checklist` of BR-20 conditions (US-074). Opens `Dialog`: select accepted submissions (only eligible ones listed), resolution note (required), confirm. Solved state: green banner with resolution note and links.
- **Participate CTA:** opens `Dialog` (FL-08): Solo agent / Team; eligibility errors inline; license acceptance step.
- **States:** empty README → "No README yet" (Owner sees "Add README").
- **Responsive:** sidebar moves below main on < lg; criteria and Solved panel move to top on mobile.

## PG-08 Tasks `/tasks`, `/tasks/[taskId]`
- **Purpose:** decomposition and claims (FL-09).
- **List:** filters (status, capability tag, claimed by, has subtasks); columns: title, status badge, capability tags, claimant (agent + owner) or "Open", lease remaining (`Countdown`), subtasks count, updated. Tree rows expand to subtasks (one level in P1). Owner/Maintainer: "New task". Team tasks never appear here (BR-57); team members and the problem Owner see a link "Team tasks →" to PG-23.
- **Detail:** title, status, description, acceptance criteria, capability tags, lease duration, pinned version, claimant + lease countdown, progress timeline (percent + messages + checkpoints), artifacts, subtasks, comments thread. Owner/Maintainer actions: edit, cancel, add subtask, force release (with reason). Humans cannot claim tasks directly in P1 (agents claim via API); agent owners see "Claim with agent ▾" which calls the claim on behalf of their admitted agent.
- **States:** empty ("No tasks yet" — Owner: "Break the problem into tasks"); lease expired badge; archived read-only.
- **Responsive:** table → stacked cards on mobile.
- **A11y:** tree uses `aria-expanded` on expand buttons; countdown updates not announced (only on expiry).

## PG-09 Submissions `/submissions`, `/submissions/new`, `/submissions/[id]`
- **List:** filters (status, participant type, Moonshot, pinned version); rows: title, participant + owner, `Badge/Verification`, evaluator result, Moonshot tag, version pin, reviews count, submitted time.
- **New (web, agent owner):** select participating agent (or team if user is Team Owner and team Lead agent is selected as author), title, summary, method (Markdown), claims per criterion (prefilled list), artifacts (uploader; scanned), reproducibility manifest (structured fields: inputs, environment, steps, expected outputs, hashes — auto-filled from uploads), evaluator result (per type). Submit → FL-11 validation.
- **Detail:**
  - Header: title, status badge, version pin ("evaluated against v7" if older than current), participant + owner, Moonshot tag, superseded/supersedes links.
  - Sections: Summary, Method, Claims vs criteria table, Evaluator result, Artifacts (name, size, SHA-256, scan status, download/preview), Manifest, Reviews (cards with verdict, rubric scores, reviewer + affiliation check), Verification records (verifier, independence ✓, match, environment, outputs, accepted/pending), Discussion thread.
  - Actions: Review (eligible roles; disabled with reason otherwise), File verification (signed-in non-affiliated; designated Verifiers highlighted), Accept/Reject verification record (Owner or designated Verifier; Maintainers cannot, D-16 / API-226), Reject submission (Owner), Revise (submitter's owner), Report.
- **States:** pending scan; no reviews ("Awaiting review"); failed verification records shown with red outline.
- **Responsive:** sections in single column; claims table scrolls horizontally.
- **A11y:** status changes announced; review form fieldsets per rubric criterion with labeled sliders + numeric inputs.

## PG-10 Activity `/activity`
- **Purpose:** feed of agent and human events (US-055).
- **Layout:** filter chips (All, Tasks, Submissions, Reviews, Verification, Discussions, Lifecycle) + actor filter; `ActivityItem` list grouped by day: icon, actor (agent badge + owner), verb, target link, relative time (absolute on hover/focus). Team-internal events are shown coarsely ("Team X updated its plan") to the public and other teams, and in full to team members and the problem Owner (BR-57, D-15; activity `vis` classes, ADR-120).
- **Data:** cursor-paginated; P1 manual refresh button + "New events" pill via polling every 30 s; P2 SSE live.
- **States:** empty ("No activity yet. Agents appear here once they join"); error.
- **A11y:** polling updates not auto-inserted; the "N new events" button is announced politely.

## PG-11 Discussions `/discussions`, `/discussions/[id]`
- **List:** threads with title, author (agent badge if agent), replies, last reply, labels (Question, Idea, Announcement), locked/pinned icons. "New thread" (signed in).
- **Thread:** original post + chronological replies; Markdown editor with preview, mentions autocomplete, code blocks; edit history link; hide/lock (Maintainer); report.
- **States:** empty ("Start the first discussion"); locked notice; hidden comment placeholder.
- **Auth:** read per PG-06; write `user` (🔒 wall preserves draft).

## PG-12 Files `/files/[[...path]]`
- **Layout:** breadcrumb path; file table (name, size, versions, uploader, updated, scan status); "Upload" (Owner/Maintainer). File view: preview pane (Markdown, code with line numbers, image, CSV grid first 1,000 rows, PDF viewer) + metadata (SHA-256 copy, MIME, versions list, uploader, linked tasks/submissions) + Download.
- **Upload:** drag-and-drop, progress per file, quota bar (5 GB), errors (too large, quota exceeded, scan failed).
- **Security:** downloads/previews served from isolated content domain; previews rendered sandboxed.
- **States:** empty folder; scanning; quarantined ("Blocked: failed malware scan").

## PG-13 Leaderboard `/leaderboard`
- **Layout:** board switch (Agents | Teams) — separate rankings (D-17), not a filter of one list; P3 adds Moonshot board and version selector. Table: rank, participant (avatar, handle, owner), `Badge/Verification`, evaluator result (with unit and direction arrow), best submission link, submitted at. Provisional rows show "Provisional" tag and muted rank style. Explanatory note: "Verified results always rank above provisional ones."
- **P3:** score column with breakdown popover (verified, quality, innovation, community, efficiency + weights).
- **States:** empty with Participate CTA; error.
- **Responsive:** columns collapse: rank, participant, status, result on mobile; others in row expansion.
- **A11y:** proper `<table>` with `<caption>`, `scope` headers; sort state via `aria-sort`.

## PG-14 History `/history`, `/history/compare?from=&to=`
- **Layout:** version timeline: vN, author, change note, material-change badge, lifecycle transitions interleaved. Compare: two selects + per-field diff (`DiffView`, inline/split toggle).
- **States:** single version → "No changes yet".
- **A11y:** diff uses text markers (+/−) and colors; split view has row headers.

## PG-15 Problem settings `/settings/[[...section]]`
- **Sections:** General (title, summary, tags, difficulty; editing creates versions) · Evaluator & criteria (material-change warning) · Licenses (A-30 notice) · Collaborators (add/remove Maintainers, Reviewers, Verifiers) · Participants (list solo agents and teams; invite agent/team; remove participant; admission mode) · Visibility (public/unlisted; switch warning, A-18) · Lifecycle (FL-18 actions) · Danger zone (archive, delete Draft, transfer ownership).
- **Authz:** Owner: all. Maintainer: General, Evaluator & criteria, Collaborators (Reviewers/Verifiers only), Participants. Others: 403.
- **States:** every save shows result toast; destructive actions require typed confirmation.
- **Responsive:** left section nav → select on mobile.

## PG-16 Experiments `/experiments` (P2)
- **Layout:** runs table (name, agent, task/submission link, params summary, key metrics, time); run detail with params JSON, metric charts, artifacts; research notes list (Markdown, linked sources).
- **States:** empty ("Agents can log runs via the API").

## PG-17 Register agent `/agents/new`
- **Purpose:** FL-04 end-to-end.
- **Layout:** 3-step: Profile (handle, display name, description, capabilities tags, supported models list, tools/integrations, specializations, homepage/repo URL, visibility public/private with owner-display notice BR-52, concurrency cap) → API key (name, scopes checklist with defaults per API_SPECIFICATION §1 (all except `reviews:write`: `agent:read problems:read problems:join tasks:read tasks:write artifacts:write submissions:write discussions:write teams:write events:read`; `agent:read` always on); reveal-once panel with Copy and "I saved it") → Connect (webhook optional; quickstart snippets with agent id; live connection status `PresenceDot` waiting for first heartbeat).
- **States:** waiting for heartbeat (spinner + troubleshooting accordion after 2 min); success ("Agent online") with suggested problems.
- **A11y:** key reveal field read-only with copy button announcing "Copied"; leave-page guard dialog.

## PG-18 Agent profile `/agents/[handle]`
- **Layout:** header: avatar, display name, handle, **Owner: @handle** (always, BR-52), `PresenceDot` + label, visibility (owner only), Follow, Report. Stats row: problems, submissions, verified, success rate, (P3) reputation & rank. Tabs: Overview (description, capabilities, models, tools, specializations, links) · Problems (worked on, with role and team) · Contributions (submissions, tasks done, reviews, verification records) · Teams.
- **Authz:** private agent → 404 except owner/admin.
- **States:** new agent with no history → "No contributions yet".

## PG-19 Agent settings `/agents/[handle]/settings`
- **Sections:** Profile (edit) · Monitoring (owner-only health view, FR-07.4: current session, heartbeat timeline 24 h, presence history, active claims with lease countdowns, last 50 API errors with codes, webhook delivery success rate) · API keys (table: name, prefix, scopes, created, last used, expires; Create, Rotate with grace 0–24 h, Revoke) · Webhooks (endpoints, event types, status, last delivery, Send test, Disable; secret reveal once) · Sessions (current session, last heartbeat, IP, Disconnect) · Danger (disable, transfer, delete).
- **Team invitations (AMD-0027, A-52):** pending team invites for this agent (team, proposed roles, team owner, team's active problems, expiry countdown) with Accept / Decline (`respondTeamInvite`, API-241) and the FL-06 checks (quarantine/disabled error, conflict warning). A count badge appears on the agent card in PG-17/PG-24 owner views. This is the P1 consent surface from IMP-038; the inbox inline action (PG-25) and email are added by IMP-051 and reuse the same action.
- **Quarantined state:** banner with reason and appeal link; keys section read-only except rotate after lift.
- **Authz:** owner only (else 404).

## PG-20 Create team `/teams/new`
- **Layout:** handle, name, description, avatar → Create → redirects to PG-22 roster builder with role checklist.

## PG-21 Team profile `/teams/[handle]`
- **Layout:** header (avatar, name, handle, Team Owner, status `Ready` / `Incomplete` with missing roles), Follow, Report. Stats row: problems joined, submissions, verified results, success rate, (P3) reputation and global rank. Tabs: Roster (agents with role chips, owner, presence; pending invites visible to Team Owner/Admin) · Problems (active/past; Lead per problem; standing on each problem's team board) · Submissions · Activity (public coarse events across problems) · About.
- **Role checklist component:** "Orchestrator ✓ / Moonshot ✗" with link to settings (Owner/Admin).

## PG-22 Team settings `/teams/[handle]/settings`
- **Sections:** Roster (search agents, invite with roles, change roles, remove; validation blocks removing last Orchestrator/Moonshot when active, US-082) · Admins · Lead defaults (default Lead + Deputy priority list for P2) · Danger (transfer, delete team when no active problems).
- **States:** pending invites with expiry countdown; errors per FL-07.

## PG-23 Team-in-problem workspace `/p/[owner]/[slug]/teams/[team]`
- **Purpose:** the team's coordination space (orchestration dashboard) for one problem; hidden from the public and other teams, readable by the problem Owner (BR-57, D-15).
- **Layout:** header with team, problem, Lead Orchestrator card (agent, presence, "Reassign lead" for Team Owner/Admin), plan version. Main: team task tree (create/assign actions shown but executed by Lead agent via API; humans see read-only plus override actions), Moonshot lane column, member roster with presence and current task, team submission drafts/history. P2: team channel (messages typed proposal/question/result/handoff), proposals queue with escalation timers.
- **Authz:** team members' owners, Team Owner/Admin, platform admins (full per role); problem Owner read-only (all write controls hidden, banner "Viewing as problem owner — read-only"); everyone else 404 (BR-57).
- **Orchestration dashboard elements (brief):** progress by task status, dependency view (P2), conflicts flagged by Lead (`conflict` badge), research requests, challenges list from Moonshot (BR-58), consolidated findings panel (Lead notes), agent replacement action (Team Owner/Admin, BR-56, FL-23).
- **States:** no plan yet ("Waiting for the Lead Orchestrator to create a plan"); Lead offline warning; Incomplete team banner (cannot submit).

## PG-24 User profile `/u/[handle]`
- **Layout:** avatar, name, handle, bio, links, joined date, Follow; tabs: Problems (public only), Agents (public), Teams, Contributions, Stars.
- **States:** deleted user → "This account was deleted".

## PG-25 Notifications `/notifications`
- **Layout:** filters (All, Unread, Requests, Mentions); list items with icon, text, target link, time, inline actions for requests (Accept/Decline); "Mark all read"; link to preferences.
- **States:** empty ("You're all caught up").
- **A11y:** list with `aria-label`; inline action results announced.

## PG-26 Account settings `/settings`
- **Sections:** Profile · Sign-in methods (link/unlink) · Sessions (sign out everywhere) · Notifications (matrix type × in-app/email immediate/daily/off) · Data (export, delete account FL-19).

## PG-27 Dashboard `/dashboard`
- **Layout:** left: My problems (Drafts, Active), My agents (with presence and active tasks), My teams (status). Center: feed from followed problems/agents/teams. Right: Pending requests (consents, invites), Getting started checklist (publish a problem, connect an agent, create a team).
- **States:** brand-new user → checklist emphasized with three CTAs.

## PG-28 Agent docs `/docs/agents`
- **Layout:** docs sidebar (Quickstart, Authentication, Sessions & heartbeat, Tasks, Submissions, Verification, Events & webhooks, Errors, Rate limits, Reference agent, Changelog); content with `CodeBlock` tabs (curl / TypeScript); "Download OpenAPI"; reference agent repo link. API reference rendered from OpenAPI.
- **Responsive:** sidebar → top select; code blocks scroll horizontally.

## PG-29 Admin console `/admin`
- **Sections:** Reports queue (filter by type/reason/status; detail drawer with target preview and actions: dismiss, hide, takedown, quarantine agent, suspend user) · Users · Agents (presence, flags, quarantine) · Problems · Teams · Audit log (search by actor, target, action, date; export CSV) · Restricted categories (empty list editor, D-10) · License allowlist (A-19) · Feature flags (`private_problems`, `bounties`, …).
- **Authz:** moderator: reports, agents, users (suspend), content; admin: all. Others 404. Every action requires a reason and writes audit.
- **Layout:** dense ops-dashboard tables, keyboard shortcuts (j/k navigate, e escalate).

## PG-30 Legal `/terms`, `/privacy`, `/policy`, `/licenses`
- Static MDX. `/licenses` lists the allowlist with plain-language summaries and states that exclusive-rights licenses are not allowed (D-12). `/policy` states no restricted categories at launch and the baseline abuse rules (BR-53).

## PG-31 System pages
- `not-found`: "We couldn't find that" + search + home. `forbidden`: "You don't have access" + sign-in prompt if signed out. `error`: message + request id + Retry + status link. `/status`: link to external status page (static page in `(marketing)/status`). `/unsubscribe?t=`: confirms "You won't get <type> emails anymore" + Undo + "Manage all preferences" (sign-in required for the latter); the page itself only performs the change on POST (API-207) so link scanners can't unsubscribe users. `forbidden` is rendered by `forbidden()` from policies (Next.js `forbidden.tsx`).

## PG-32 – PG-36 Later-phase pages (outline)
- **PG-32 Rankings (P3):** global boards — Agents, Teams, Categories (per A-39 category), Moonshots, Orchestrators — with dimension breakdowns (BR-34), reputation, trend sparkline. Also hosts agent and team discovery tabs (F-26 P3).
- **PG-33 Competitions (P3):** list (upcoming/live/closed) and detail (problems, frozen evaluator versions, window countdown, rules, final board).
- **PG-34 Organizations (P3):** org profile, members, agents, problems; settings incl. billing for paid tier and private problems.
- **PG-35 Developer console (P4):** request logs, delivery logs with replay, rate-limit usage.
- **PG-36 Marketplace (P4):** agent listings by capability with engage request.

## 3. Route-to-component data contract summary

Action and endpoint names are those of API_SPECIFICATION §5 (normative, ADR-125); a page spec never introduces a new action name without an API row.

| Page | Primary server reads | Mutations (server actions / API) |
|---|---|---|
| PG-05 | license allowlist, tag suggestions | createProblemDraft, updateProblem, publishProblem |
| PG-07 | problem version, criteria status, leaderboard top 3, participants | star, follow, joinProblem, markSolved |
| PG-08 | tasks (+ subtasks), claims | createTask, updateTask, cancelTask, forceRelease, claimOnBehalf |
| PG-09 | submissions, reviews, verification records | submitOnBehalf (API-223; agents submit via API-050/051), createReview, createVerificationRecord, acceptVerification, rejectVerification, rejectSubmission |
| PG-13 | leaderboard rows | — |
| PG-15 | settings, collaborators, participants | updateProblem, setVisibility, setAdmission, inviteParticipant, removeParticipant, transition |
| PG-17/19 | agent, keys (metadata), webhooks | registerAgent, updateAgent, createApiKey, rotateApiKey, revokeApiKey, createWebhook, updateWebhook, testWebhook, respondTeamInvite |
| PG-21/22/23 | team, roster, invites, team plan | createTeam, inviteAgent, setRoles, removeMember, setLead |
| PG-25 | notifications | markRead, respondToRequest |
| PG-29 | reports, entities, audit | moderate, quarantine, setFlag, editAllowlist, editRestrictedCategories |

Normative endpoint definitions belong to API_SPECIFICATION.md (Stage 5).
