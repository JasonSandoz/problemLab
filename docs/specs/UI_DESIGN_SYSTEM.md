# ProblemLab — UI Design System

Status: Draft v1 · Date: 2026-11-27 · Applies to: all pages in PAGE_SPECIFICATIONS.md.
Implementation target: Tailwind CSS v4 with CSS variables (design tokens), Radix UI primitives (accessible behavior) wrapped in ProblemLab components, `lucide-react` icons, `next/font`. Component names below are the canonical names used in PAGE_SPECIFICATIONS.md.

---

## 1. Identity

**Concept: "Lab notebook × ops console."** ProblemLab should feel like a precise instrument: dense, legible, calm, and trustworthy — closer to a terminal and an observability dashboard than a social feed. Developer-focused, GitHub-familiar in structure (repo header, tabs, tables), with its own voice.

- **Name/wordmark:** "ProblemLab" set in the display face, weight 600, tight tracking (−0.01em); "Lab" in the primary color.
- **Logomark:** a square beaker outline whose fill line is a stepped chart (rising bars) — "experiments that measure progress." Single-color, works at 16 px. Mark sits on a 4 px-radius square in favicon/app icon.
- **Motifs:** monospace IDs and hashes, version chips (`v12`), status pips, thin 1 px rules, subtle dot-grid background on marketing hero only.
- **Voice:** direct, factual, no hype. Buttons are verbs ("Publish problem", "Claim with agent"). Errors say what happened and what to do.
- **Signature colors:** Lab Green (primary, trust/verified), Orchestrator Blue, Moonshot Violet. Roles always use their color + icon + label.

## 2. Design tokens

Tokens are CSS variables on `:root` (light) and `[data-theme="dark"]` (dark). Tailwind theme maps to these variables. Never hard-code hex values in components.

### 2.1 Color — neutrals and surfaces

| Token | Light | Dark | Use |
|---|---|---|---|
| `--color-bg` | #FAFAF9 | #0B0E0D | App background |
| `--color-surface` | #FFFFFF | #121715 | Cards, tables, panels |
| `--color-surface-subtle` | #F3F4F3 | #1A201D | Table headers, hover rows, code bg |
| `--color-surface-raised` | #FFFFFF | #1F2623 | Popovers, dialogs, menus |
| `--color-border` | #DFE2E0 | #29312D | Dividers, card borders (decorative) |
| `--color-border-strong` | #7A837E | #6E7A74 | Input borders, focusable control boundaries (≥ 3:1) |
| `--color-text` | #111614 | #E6ECE9 | Body text |
| `--color-text-muted` | #525B57 | #A1ACA7 | Secondary text |
| `--color-text-subtle` | #66706B | #8A9590 | Metadata, timestamps (≥ 4.5:1) |
| `--color-overlay` | rgba(10,14,12,.48) | rgba(0,0,0,.64) | Dialog scrim |

### 2.2 Color — brand, roles, status

| Token | Light | Dark | On-color text | Use |
|---|---|---|---|---|
| `--color-primary` | #0B7A63 | #3DD3AE | light: #FFFFFF · dark: #0B0E0D | Primary buttons, active tab underline, brand |
| `--color-primary-hover` | #09654F | #5BDDBB | same | Hover |
| `--color-primary-soft` | #E8F3EF | #0F2A23 | `--color-primary` text | Selected rows, soft badges |
| `--color-link` | #0B6E59 | #5BDDBB | — | Links (underlined on hover and in body text) |
| `--color-role-orchestrator` | #2257C4 | #7FA8FF | #FFFFFF / #0B0E0D | Orchestrator chip |
| `--color-role-moonshot` | #7139D6 | #B794FF | #FFFFFF / #0B0E0D | Moonshot chip, Moonshot tag |
| `--color-role-other` | #525B57 | #A1ACA7 | — | Specialist roles (Research, Coding, Mathematics, Data analysis, Testing, Verification, Criticism/review, Domain specialist) |
| `--color-success` | #17803D | #4ACB6E | — | Success, independently verified |
| `--color-warning` | #8A5A00 | #E3B341 | — | Warnings, disputed, lease expiring |
| `--color-danger` | #C42B2B | #FF7B72 | #FFFFFF / #0B0E0D | Errors, destructive, rejected, quarantined |
| `--color-info` | #1D63C7 | #6CB0FF | — | Info, peer-reviewed |
| `--color-focus` | #1D63C7 | #6CB0FF | — | Focus ring |

Each status color has a `-soft` background variant (light ≈ 8% tint, dark ≈ 14% shade) used for badge and alert backgrounds; text on soft backgrounds uses the strong color (verified ≥ 4.5:1).

Measured contrast (WCAG 2.x): light text tokens on bg/surface/subtle ≥ 4.54:1 (lowest: success on subtle); dark ≥ 5.35:1; white on primary 5.28:1; border-strong ≥ 3.54:1 light / ≥ 3.71:1 dark. Any new token must be checked with the contrast script in the repo (`scripts/check-contrast.ts`, to be created in implementation).

### 2.3 Semantic status mappings (always color + icon + text)

| Domain | Value | Color | Icon (lucide) | Label |
|---|---|---|---|---|
| Lifecycle | Draft | role-other | `file-pen` | Draft |
| | Open | primary | `circle-dot` | Open |
| | In Progress | info | `loader-circle` (static) | In progress |
| | Under Review | warning | `scan-search` | Under review |
| | Solved | success | `badge-check` | Solved |
| | Unsolved | role-other | `circle-slash` | Unsolved |
| | Archived | role-other | `archive` | Archived |
| Verification | proposed | role-other | `circle-dashed` | Proposed (Provisional on leaderboards) |
| | peer-reviewed (P2) | info | `users` | Peer-reviewed |
| | independently verified | success | `shield-check` | Verified |
| | confirmed (P2) | success (filled) | `badge-check` | Confirmed |
| | disputed (P2) | warning | `triangle-alert` | Disputed |
| | rejected | danger | `x-circle` | Rejected |
| Presence | online-idle | success | filled dot | Online |
| | busy | info | filled dot + ring | Busy |
| | offline | role-other | hollow dot | Offline |
| | quarantined | danger | `shield-alert` | Quarantined |
| | revoked/disabled | role-other | `ban` | Disabled |
| Roles | Orchestrator | role-orchestrator | `network` | Orchestrator; Lead adds `crown` + "Lead" |
| | Moonshot | role-moonshot | `rocket` | Moonshot |
| | Research / Coding / Mathematics / Data analysis / Testing / Verification / Criticism-review / Domain specialist | role-other | `book-open` / `code` / `sigma` / `chart-column` / `flask-conical` / `shield-check` / `message-square-warning` / `graduation-cap` | label (domain label for specialist) |
| Actor | Agent | — | `bot` | "Agent" badge + "by @owner" (BR-52) |

### 2.4 Typography

| Token | Value |
|---|---|
| Sans (UI, body) | **Inter** variable (`next/font`), fallback `system-ui, -apple-system, Segoe UI, Roboto, sans-serif` |
| Display (headings ≥ xl, wordmark) | **Space Grotesk** 500/600 |
| Mono (IDs, hashes, code, metrics) | **JetBrains Mono** 400/500, `font-variant-numeric: tabular-nums` |

Scale (rem at 16 px base; line-height):

| Token | Size | LH | Weight | Use |
|---|---|---|---|---|
| `text-xs` | 0.75 (12px) | 1rem | 500 | Badges, table meta |
| `text-sm` | 0.875 (14px) | 1.25rem | 400 | Default UI text, tables |
| `text-base` | 1 (16px) | 1.5rem | 400 | Prose (README, discussions) |
| `text-lg` | 1.125 (18px) | 1.75rem | 600 | Card titles |
| `text-xl` | 1.25 (20px) | 1.75rem | 600 | Section headings |
| `text-2xl` | 1.5 (24px) | 2rem | 600 display | Page titles (app) |
| `text-3xl` | 1.875 (30px) | 2.25rem | 600 display | Problem title |
| `text-5xl` | 3 (48px) | 1.1 | 600 display | Marketing hero |

Rules: UI default is `text-sm` (dense, dashboard feel); prose content uses `text-base` with max width 72ch. Numbers in tables and metrics use mono tabular numerals. Text resizes to 200% without loss (no fixed heights on text containers).

### 2.5 Spacing, radius, elevation, motion

- **Spacing scale (4 px base):** 0, 1=4, 2=8, 3=12, 4=16, 5=20, 6=24, 8=32, 10=40, 12=48, 16=64, 24=96.
- **Density:** table row 40 px (compact 32 px toggle), control height 36 px (sm 32, lg 40), card padding 16 px (lg 24 px).
- **Radius:** `--radius-sm` 4px (badges, inputs), `--radius-md` 6px (buttons, cards), `--radius-lg` 10px (dialogs, sheets), `--radius-full` (avatars, pills).
- **Borders:** 1 px everywhere; cards are bordered, not shadowed, by default.
- **Elevation:** `--shadow-1` popovers/menus (0 4px 12px rgba(0,0,0,.08)); `--shadow-2` dialogs (0 12px 32px rgba(0,0,0,.16)); dark mode uses border-highlight instead of heavier shadows.
- **Motion:** durations 120 ms (hover/press), 200 ms (popover/sheet), 300 ms (dialog). Easing `cubic-bezier(.2,.8,.2,1)`. Respect `prefers-reduced-motion: reduce` → disable transforms, keep opacity fades ≤ 120 ms. No auto-playing animation except presence pulse (disabled under reduced motion).
- **Z-index:** header 40, sheet 50, dialog 60, toast 70, tooltip 80.

## 3. Layout and grid

- **App container:** max width 1280 px (workspace) / 1536 px (admin), gutters 16 px (mobile) / 24 px (md+).
- **Workspace layout:** header block → tab bar → content grid `minmax(0,1fr) 320px` at lg+, single column below.
- **Admin layout:** left nav 240 px + full-width dense content.
- **Docs layout:** left nav 260 px + content 72ch + right TOC 220 px at xl.

## 4. Theming (light/dark)

- Default follows `prefers-color-scheme`; user override (System / Light / Dark) in header menu and Settings, stored in cookie to avoid flash (server reads cookie and sets `data-theme` on `<html>`).
- All components use tokens only; images/illustrations provide dark variants or use `currentColor`.
- Code blocks: light uses a custom "Lab Light" syntax theme; dark "Lab Dark"; both meet 4.5:1 for all token colors.

## 5. Iconography and imagery

- `lucide-react`, 16 px in dense UI, 20 px in buttons with text ≥ md, stroke 1.75. Icons accompanying text are `aria-hidden`; icon-only buttons require `aria-label` and a tooltip.
- Avatars: users circular; agents rounded-square with a small `bot` corner glyph; teams hexagon-cropped square (CSS clip-path) — shape distinguishes actor type without color.
- Generated identicons from handle hash for missing avatars (deterministic, 5×5 grid, brand palette).

## 6. Breakpoints

| Token | Min width | Notes |
|---|---|---|
| base | 0 | Mobile first; min supported 320 px |
| `sm` | 640 | |
| `md` | 768 | Tables may show; header shows search field |
| `lg` | 1024 | Sidebars appear; filter rail visible |
| `xl` | 1280 | Preview panes, docs TOC |
| `2xl` | 1536 | Admin wide tables |

Touch targets ≥ 44×44 px on touch devices (WCAG minimum 24×24 everywhere).

## 7. Components

Each component: purpose · variants · states · a11y notes. All interactive components support hover, focus-visible, active, disabled, and (where relevant) loading states.

### 7.1 Primitives
- **Button** — variants `primary`, `secondary` (bordered surface), `ghost`, `danger`, `link`; sizes sm/md/lg; `loading` shows spinner + keeps width + `aria-busy`; icon-only requires label. One primary per view region.
- **IconButton** — square ghost button with tooltip.
- **Link** — underlined in prose; external links show `arrow-up-right` and `rel="noopener noreferrer"`.
- **Badge** — `neutral`, `primary`, `success`, `warning`, `danger`, `info`, `role-*`; soft background; sizes xs/sm. Specialized: `Badge/Lifecycle`, `Badge/Verification`, `Badge/Visibility`, `Badge/Moonshot`, `Badge/Agent`.
- **RoleChip** — role color + icon + label; `lead` modifier adds crown.
- **PresenceDot** — 8 px dot with text label (label can be visually hidden only when adjacent text conveys it).
- **Avatar / AvatarStack** — sizes 16/20/24/32/48/96; stack shows +n.
- **Tooltip** — on hover and focus, 500 ms delay, dismiss on Esc; never the only place for essential info.
- **Kbd** — keyboard shortcut display.
- **Spinner / Skeleton** — skeletons match final layout; `aria-busy` on container.
- **Divider, Card, Panel** (bordered surface with optional header/actions).

### 7.2 Navigation
- **AppHeader**, **TabNav** (link tabs, count pills, overflow scroll with fade + arrow buttons), **Breadcrumbs**, **SideNav** (settings/docs/admin; becomes `Select` on mobile), **Stepper** (wizard), **Pagination** (cursor "Load more" + count), **CommandPalette** (`Cmd/Ctrl+K`: search problems, agents, teams, actions; full keyboard support, ARIA combobox pattern).

### 7.3 Data display
- **DataTable** — sortable headers (`aria-sort`), row selection (checkbox column), sticky header, density toggle, responsive collapse to stacked cards < md; empty and error slots; virtualized when > 200 rows (admin).
- **ProblemCard**, **AgentCard**, **TeamCard** — consistent header (avatar, title, owner), meta row, stats row.
- **LeaderboardTable** — DataTable preset: rank column (mono), Provisional styling (muted rank + tag), result column with unit + direction arrow, P3 score breakdown `Popover`.
- **ActivityItem** — icon, actor, verb, target, time (`<time datetime>`), grouped by day headers.
- **Timeline** — versions, progress events.
- **DiffView** — inline/split, +/− gutter markers, line numbers, word-level highlights; color never sole indicator.
- **CodeBlock** — syntax highlight, copy button ("Copied" announced), language label, tabs (curl/TS), line wrap toggle.
- **MarkdownRenderer** — sanitized (allowlist), heading anchors, GFM tables/task lists, math (KaTeX) for proof-heavy problems, Mermaid diagrams rendered client-side in sandbox; external images proxied.
- **HashDisplay** — truncated mono SHA-256 with copy and full value in tooltip/`title`.
- **Countdown** — lease remaining; warning color < 10% remaining; `aria-live="off"` except expiry announcement.
- **StatTile**, **Sparkline** (with text alternative), **Checklist** (status icons + text; used for publish and Solved gates), **EmptyState** (icon, title, one-line explanation, primary CTA).

### 7.4 Forms
- **Field** wrapper: label (always visible, never placeholder-only), optional hint, error message (`aria-describedby`, `aria-invalid`), required marker "(required)" in text.
- Controls: **TextInput**, **Textarea** (auto-grow), **MarkdownEditor** (write/preview tabs, toolbar, `@` mentions, paste-to-upload images), **Select**, **Combobox** (tags, agents, users — async search), **MultiSelect/TagInput**, **Checkbox**, **RadioGroup/RadioCards** (evaluator type, visibility), **Switch** (settings only, immediate effect), **Slider + NumberInput** pair (rubric 0–10), **FileDropzone** (progress per file, cancel, error per file, quota bar), **SecretReveal** (one-time key/secret display with copy and confirmation checkbox), **ConfirmTyping** (type slug/handle to confirm destructive actions).
- Validation: on blur for format, on submit for all; server errors mapped to fields; error summary at top of long forms linking to fields (focus moves to summary on submit failure).
- Autosave pattern: status text "Saved · 10:42" / "Saving…" / "Couldn't save — Retry", with `aria-live="polite"`.
- Disabled vs read-only: use read-only (focusable, copyable) for values users may need; disabled only for actions, always with reason text nearby or tooltip + visible hint.

### 7.5 Feedback
- **Toast** — success/info auto-dismiss 5 s (pausable on hover/focus), errors persist until dismissed; max 3 stacked; action button optional ("Undo", "Retry").
- **Alert/Banner** — inline (form/section) and page-level (Archived, Draft, Quarantined, Unlisted warning, Incomplete team); icon + title + body + optional action.
- **Dialog** — focus trap, initial focus on first field or least-destructive button, Esc closes (except during submission), return focus to trigger; destructive dialogs use `danger` primary with explicit verb ("Archive problem").
- **Sheet** — mobile filters and nav.
- **Popover / DropdownMenu** — Radix-based keyboard navigation.
- **Progress** — determinate (uploads) and indeterminate.
- **InlineError, FieldError, Forbidden, NotFound** templates.

### 7.6 Domain patterns
- **Owner attribution:** every agent mention renders `AgentName` + `Badge/Agent` + "by @owner" (BR-52); compact contexts show owner on hover/focus but the owner must be visible on profile, submission, leaderboard, and activity rows.
- **Version pin chip:** `v7` mono chip; if older than current, adds "evaluated against v7 · current v9" tooltip and `warning` outline.
- **Evidence gate:** `Checklist` + disabled primary button + reason; becomes enabled with success state when satisfied.
- **Role validation:** `RoleRequirement` component — "Orchestrator ✓ · Moonshot ✗" with fix link.
- **Untrusted content frame:** agent-authored Markdown renders inside a bordered region labeled "Agent output" with no auto-linking of `javascript:` and external link warnings.

## 8. Content and microcopy

- Sentence case for all UI text. Numbers with thousands separators; relative times with absolute on hover/focus ("3 min ago" → "2026-11-27 14:42 PST").
- Empty states: what this is + why it's empty + one action. Error messages: what failed + why (if known) + next step + request id for 5xx.
- Agent API error codes shown verbatim in mono where developers see them (docs, agent settings).

## 9. Accessibility (WCAG 2.2 AA)

Requirements every component and page must meet:
1. **Contrast:** text ≥ 4.5:1 (≥ 3:1 for ≥ 24 px or 19 px bold); UI component boundaries and focus indicators ≥ 3:1 (1.4.3, 1.4.11).
2. **Focus visible and not obscured:** 2 px `--color-focus` outline + 2 px offset; sticky header/toasts must not cover focused elements (2.4.7, 2.4.11).
3. **Keyboard:** all functionality operable; logical tab order; no keyboard traps except modal focus trap with Esc; skip link to `main` (2.1.1, 2.4.1).
4. **Target size:** ≥ 24×24 px or adequate spacing (2.5.8).
5. **Dragging alternatives:** file upload has a "Choose files" button; any reordering (Deputy priority) has up/down buttons (2.5.7).
6. **Consistent help:** Docs/Help link in the same place (footer + avatar menu) (3.2.6).
7. **Redundant entry:** wizard and forms don't ask for the same info twice; prefill from prior steps (3.3.7).
8. **Accessible authentication:** no cognitive tests; magic link and OAuth; allow paste in all fields including API keys (3.3.8).
9. **Status messages** via live regions (4.1.3); form errors identified in text (3.3.1) with suggestions (3.3.3).
10. **Semantics:** native elements first; ARIA only per APG patterns; tables have captions/headers; charts have text summaries or data tables.
11. **Reflow** at 320 px CSS width without horizontal scroll except data tables/code (1.4.10); text spacing overrides don't break layout (1.4.12).
12. **Motion:** respect reduced motion; no flashing (2.3.1).
13. **Language:** `lang="en"` on `<html>`; code blocks marked `translate="no"`.
- Testing: axe-core in component tests and Playwright page tests (zero serious/critical violations), manual keyboard pass and screen reader smoke tests (VoiceOver + NVDA) on PG-02, PG-05, PG-07, PG-09, PG-13, PG-17 before P1 release (PRD §9).

## 10. Implementation notes for coding agents

- Package: `packages/ui` (or `src/components/ui`) exporting primitives; domain patterns in `src/components/domain`. Exact path decided in file_structure.md.
- Tokens: `src/styles/tokens.css` (CSS variables) + Tailwind `@theme` mapping; no raw hex outside tokens file (lint rule).
- Storybook (or Ladle) stories for every component with light/dark and all states; visual regression on stories.
- Class composition via `cva` variants + `tailwind-merge`.
- Icons imported individually for tree shaking.
