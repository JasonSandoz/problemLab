# AMD-0029: Boundary import allowlists that dependency-cruiser cannot apply literally

Status: proposed
Raised by: coding agent in IMP-001
Affected IDs: T-57, ADR-101, ADR-124, file_structure §2–§3, ARCHITECTURE §4.1

Problem: IMP-001 has to turn file_structure §2–§3 into `.dependency-cruiser.cjs` rules. Three sentences do not say which import edges are legal, so the rules use only the edges the text already names. The gaps:

1. file_structure §3 says "`notifications`, `events`, `audit` → consumed by all; they depend on no domain module except for read DTOs". "Consumed by all" is encoded as an `index.ts` allow from every other module to those three. "Except for read DTOs" is not encoded. It could mean type-only imports of another module's `index.ts`, value imports of query functions, or imports from `src/contracts`. dependency-cruiser can tell type-only imports from value imports, but the sentence does not say which.

2. file_structure §2 says infrastructure "May import: `src/platform/db`, Drizzle". ARCHITECTURE §4.1 (higher precedence) says infrastructure implements ports and that application and infrastructure import `server-only`. The cruiser rule therefore allows own infrastructure files, `src/platform/db`, `drizzle-orm`, and `server-only`. It does not allow own domain types or `src/platform/ports`, which a repository would need and which §4.1's "implements ports" might imply. The §2 cell does not list them.

3. file_structure §2 says application may import own domain and infrastructure, `src/platform/{db,ports,events,errors,flags,observability}`, and other modules' `index.ts`. The platform tree puts `ActorContext` in `src/platform/auth`, which is not in that list. The rule does not allow `src/platform/auth` from application.

Options:
A) Keep the strict rules shipped in IMP-001. Widen them only when a later IMP has a concrete import and this amendment is accepted with the exact edges.
B) Allow notifications/events/audit to type-import any module `index.ts`; allow infrastructure to import own domain and `src/platform/ports`; allow application to import `src/platform/auth`.

Recommendation: A until the product owner picks the edges. B is the likely end state, but choosing it now would be a guess.

Impact: `.dependency-cruiser.cjs` only. No migrations. IMP-004 (repositories) and IMP-009/IMP-011 (audit calls, ActorContext) are the first tasks that will hit these rules. No spec body text was changed.
