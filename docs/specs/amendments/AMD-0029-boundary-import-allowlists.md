# AMD-0029: Boundary import allowlists that dependency-cruiser cannot apply literally

Status: accepted (option B, scoped) · Date: 2026-11-27
Raised by: coding agent in IMP-001
Accepted by: the user, via Lead Engineer ("go with your recommendations: AMD-0029 B as scoped")
Affected IDs: T-57, ADR-101, ADR-124, file_structure §2–§3, ARCHITECTURE §4.1, AGENTS §2–§3, IMP-001, IMP-009, IMP-011
Recorded in: DECISIONS.md §4.1

Problem: IMP-001 has to turn file_structure §2–§3 into `.dependency-cruiser.cjs` rules. Three sentences do not say which import edges are legal, so the rules use only the edges the text already names. The gaps:

1. file_structure §3 says "`notifications`, `events`, `audit` → consumed by all; they depend on no domain module except for read DTOs". "Except for read DTOs" is not encoded. It could mean type-only imports of another module's `index.ts`, value imports of query functions, or imports from `src/contracts`.
2. file_structure §2 says infrastructure "May import: `src/platform/db`, Drizzle". ARCHITECTURE §4.1 says infrastructure implements ports. The cell does not list own domain types or `src/platform/ports`.
3. file_structure §2 says application may import own domain and infrastructure, `src/platform/{db,ports,events,errors,flags,observability}`, and other modules' `index.ts`. `ActorContext` lives in `src/platform/auth`, which is not in that list.

Options:
A) Keep the strict rules shipped in IMP-001. Widen them only when a later IMP has a concrete import and this amendment is accepted with the exact edges.
B) Allow notifications/events/audit to type-import any module `index.ts`; allow infrastructure to import own domain and `src/platform/ports`; allow application to import `src/platform/auth`.

Recommendation: A until the product owner picks the edges. B is the likely end state, but choosing it now would be a guess.

Decision (accepted, option B, scoped):
1. `notifications`, `events`, and `audit` may only make type-only imports (`import type`) from a domain module's public `index.ts`. They may not make value imports of other domain modules. Shared runtime contracts stay in `src/contracts`.
2. `infrastructure` may import its own module's domain types and `src/platform/ports`, in addition to `src/platform/db` and Drizzle. It may not import other modules' internals.
3. `application` may import `src/platform/auth`, but only `ActorContext` and its types and guards. No session or cookie internals.

Impact: `.dependency-cruiser.cjs` and T-57 encode the three edges. Spec body text in file_structure §2–§3 and ARCHITECTURE §4.1 is updated. IMP-009 and IMP-011 can proceed under these allowlists.
