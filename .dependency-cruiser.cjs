/**
 * Architecture boundaries for T-57 (file_structure.md §2–§3, ARCHITECTURE §4.1).
 *
 * `pathNot` lists the imports a rule allows. dependency-cruiser ORs the
 * alternatives, so a dependency that matches `pathNot` is not a violation.
 * `$1` is the module name captured from `from.path`.
 *
 * @type {import('dependency-cruiser').IConfiguration}
 */

/** @param {string} value */
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * file_structure §3. `notifications`, `events`, and `audit` are consumed by
 * every module (calls go through `index.ts`). Their own outgoing domain
 * edges are type-only imports of another module's index.ts (AMD-0029).
 */
const CONSUMED_BY_ALL = ["notifications", "events", "audit"];

/** @type {Record<string, readonly string[]>} */
const MODULE_DEPS = {
  identity: CONSUMED_BY_ALL,
  problems: CONSUMED_BY_ALL,
  files: CONSUMED_BY_ALL,
  agents: CONSUMED_BY_ALL,
  "platform-admin": CONSUMED_BY_ALL,
  participation: ["problems", "agents", "teams", ...CONSUMED_BY_ALL],
  tasks: ["problems", "participation", "teams", "files", ...CONSUMED_BY_ALL],
  teams: ["agents", "problems", "participation", ...CONSUMED_BY_ALL],
  submissions: [
    "problems",
    "participation",
    "teams",
    "files",
    "agents",
    ...CONSUMED_BY_ALL,
  ],
  leaderboards: ["submissions", "participation", ...CONSUMED_BY_ALL],
  community: ["problems", "agents", "teams", ...CONSUMED_BY_ALL],
  moderation: [
    "agents",
    "community",
    "problems",
    "submissions",
    "files",
    "identity",
    ...CONSUMED_BY_ALL,
  ],
  search: ["problems", "agents", "teams", ...CONSUMED_BY_ALL],
  notifications: [],
  events: [],
  audit: [],
};

const KNOWN_MODULES = Object.keys(MODULE_DEPS).map(escapeRegExp).join("|");

const FRAMEWORK = [
  "(?:^|/)node_modules/react/",
  "^react(?:/|$)",
  "(?:^|/)node_modules/react-dom/",
  "^react-dom(?:/|$)",
  "(?:^|/)node_modules/next/",
  "^next(?:/|$)",
];

const SERVER_ONLY = ["(?:^|/)node_modules/server-only/", "^server-only(?:/|$)"];

const TYPE_ONLY_DOMAIN_READERS = new Set(["notifications", "events", "audit"]);

function moduleDepRules() {
  return Object.entries(MODULE_DEPS).map(([mod, allowed]) => {
    const modPattern = escapeRegExp(mod);
    const allowedIndex = allowed.map(escapeRegExp).join("|");
    const typeOnlyReads = TYPE_ONLY_DOMAIN_READERS.has(mod);

    return {
      name: `${mod}-module-deps`,
      severity: "error",
      comment: typeOnlyReads
        ? `AMD-0029: ${mod} may import type from another module's index.ts; value imports of domain modules are forbidden`
        : allowed.length
          ? `file_structure §3: ${mod} may call ${allowed.join(", ")} through index.ts`
          : `file_structure §3: ${mod} has no allowed cross-module calls`,
      from: { path: `^src/modules/${modPattern}/` },
      to: {
        path: `^src/modules/(?!${modPattern}/)[^/]+/`,
        ...(allowedIndex
          ? { pathNot: `^src/modules/(?:${allowedIndex})/index\\.ts$` }
          : {}),
        ...(typeOnlyReads ? { dependencyTypesNot: ["type-only"] } : {}),
      },
    };
  });
}

/** @type {import('dependency-cruiser').IForbiddenRuleType[]} */
const forbidden = [
  {
    name: "no-circular",
    severity: "error",
    comment: "file_structure §3: cycles are forbidden",
    from: {},
    to: { circular: true },
  },
  {
    name: "not-to-unresolvable",
    severity: "error",
    comment:
      "Imports must resolve, otherwise a boundary violation can hide behind a missing module",
    from: {
      path: "^(?:app|src|reference-agent|tests|stories|scripts)/",
    },
    to: { couldNotResolve: true },
  },
  {
    name: "not-to-dev-dep",
    severity: "error",
    comment: "Production source must not import a devDependency",
    from: {
      path: "^(?:app|src)/",
      pathNot: "\\.(?:test|spec|int\\.test)\\.tsx?$",
    },
    to: {
      dependencyTypes: ["npm-dev"],
      dependencyTypesNot: ["type-only"],
    },
  },
  {
    name: "cross-module-via-index-only",
    severity: "error",
    comment:
      "file_structure §2–§3: another module is reachable only through its index.ts",
    from: { path: "^src/modules/([^/]+)/" },
    to: {
      path: "^src/modules/",
      pathNot: ["^src/modules/$1/", "^src/modules/[^/]+/index\\.ts$"],
    },
  },
  {
    name: "unknown-module-no-cross-module",
    severity: "error",
    comment:
      "file_structure §1: a module that is not in the §3 allowlist cannot call other modules. Adding a module requires an amendment.",
    from: {
      path: "^src/modules/([^/]+)/",
      pathNot: `^src/modules/(?:${KNOWN_MODULES})/`,
    },
    to: { path: "^src/modules/(?!$1/)[^/]+/" },
  },
  ...moduleDepRules(),
  {
    name: "domain-pure",
    severity: "error",
    comment:
      "file_structure §2 / ARCHITECTURE §4.1: domain imports only its own domain and src/lib",
    from: { path: "^src/modules/([^/]+)/domain/" },
    to: {
      pathNot: ["^src/modules/$1/domain/", "^src/lib/"],
    },
  },
  {
    name: "application-allowlist",
    severity: "error",
    comment:
      "file_structure §2 / AMD-0029: application may import its own domain, application, and infrastructure; platform db/ports/events/errors/flags/observability; other modules' index.ts; and src/platform/auth/actor-context.ts only. Session, cookie, and Auth.js internals stay forbidden.",
    from: { path: "^src/modules/([^/]+)/application/" },
    to: {
      pathNot: [
        "^src/modules/$1/(?:domain|application|infrastructure)/",
        "^src/modules/[^/]+/index\\.ts$",
        "^src/platform/(?:db|ports|events|errors|flags|observability)/",
        "^src/platform/auth/actor-context\\.ts$",
        ...SERVER_ONLY,
      ],
    },
  },
  {
    name: "infrastructure-allowlist",
    severity: "error",
    comment:
      "file_structure §2 / AMD-0029: infrastructure may import its own domain, src/platform/ports, src/platform/db, Drizzle, and server-only. Other modules' internals stay forbidden.",
    from: { path: "^src/modules/([^/]+)/infrastructure/" },
    to: {
      pathNot: [
        "^src/modules/$1/infrastructure/",
        "^src/modules/$1/domain/",
        "^src/platform/ports/",
        "^src/platform/db/",
        "(?:^|/)node_modules/drizzle-orm/",
        "^drizzle-orm(?:/|$)",
        ...SERVER_ONLY,
      ],
    },
  },
  {
    name: "consumers-allowlist",
    severity: "error",
    comment:
      "file_structure §2: consumers may import their own module's application",
    from: { path: "^src/modules/([^/]+)/consumers/" },
    to: {
      pathNot: ["^src/modules/$1/consumers/", "^src/modules/$1/application/"],
    },
  },
  {
    name: "contracts-zod-only",
    severity: "error",
    comment: "file_structure §2: src/contracts may import zod only",
    from: { path: "^src/contracts/" },
    to: {
      pathNot: ["^src/contracts/", "(?:^|/)node_modules/zod/", "^zod(?:/|$)"],
    },
  },
  {
    name: "platform-no-app-code",
    severity: "error",
    comment:
      "file_structure §2: src/platform may import external libraries, not application source",
    from: { path: "^src/platform/" },
    to: {
      path: "^(?:src|app)/",
      pathNot: "^src/platform/",
    },
  },
  {
    name: "components-ui-allowlist",
    severity: "error",
    comment:
      "file_structure §2 allows src/styles, Radix, and lucide. UI_DESIGN_SYSTEM §10 also requires class-variance-authority and tailwind-merge, and that document outranks file_structure.",
    from: { path: "^src/components/ui/" },
    to: {
      pathNot: [
        "^src/components/ui/",
        "^src/styles/",
        "(?:^|/)node_modules/@radix-ui/",
        "^@radix-ui/",
        "(?:^|/)node_modules/lucide-react/",
        "^lucide-react(?:/|$)",
        "(?:^|/)node_modules/class-variance-authority/",
        "^class-variance-authority(?:/|$)",
        "(?:^|/)node_modules/tailwind-merge/",
        "^tailwind-merge(?:/|$)",
        ...FRAMEWORK,
      ],
    },
  },
  {
    name: "components-domain-allowlist",
    severity: "error",
    comment:
      "file_structure §2: domain components may import ui primitives, contract types, and React",
    from: { path: "^src/components/domain/" },
    to: {
      pathNot: [
        "^src/components/domain/",
        "^src/components/ui/",
        "^src/contracts/",
        ...FRAMEWORK,
      ],
    },
  },
  {
    name: "lib-no-app-code",
    severity: "error",
    comment:
      "file_structure §2: src/lib is pure helpers and must not import app source",
    from: { path: "^src/lib/" },
    to: {
      path: "^(?:src|app)/",
      pathNot: "^src/lib/",
    },
  },
  {
    name: "reference-agent-no-app-source",
    severity: "error",
    comment:
      "file_structure §2: reference-agent must behave like a third party and must not import src/ or app/",
    from: { path: "^reference-agent/" },
    to: { path: "^(?:src|app)/" },
  },
  {
    name: "app-modules-via-index-only",
    severity: "error",
    comment:
      "file_structure §2 / ARCHITECTURE §4.1: app/ reaches a module only through index.ts",
    from: { path: "^app/" },
    to: { path: "^src/modules/[^/]+/(?!index\\.ts$).+" },
  },
  {
    name: "app-no-drizzle",
    severity: "error",
    comment: "ARCHITECTURE §4.1: app/ never imports Drizzle",
    from: { path: "^app/" },
    to: {
      path: ["(?:^|/)node_modules/drizzle-orm/", "^drizzle-orm(?:/|$)"],
    },
  },
  {
    name: "app-page-imports",
    severity: "error",
    comment:
      "file_structure §2: page and layout files may import module index.ts, components, platform/auth, lib, and the Next.js/React framework",
    from: {
      path: "^app/page\\.tsx$|^app/layout\\.tsx$|^app/.*/page\\.tsx$|^app/.*/layout\\.tsx$",
    },
    to: {
      path: "^(?:src|app)/",
      pathNot: [
        "^src/modules/[^/]+/index\\.ts$",
        "^src/components/",
        "^src/platform/auth/",
        "^src/lib/",
        "^app/",
      ],
    },
  },
  {
    name: "app-client-imports",
    severity: "error",
    comment:
      "file_structure §2: app Client Components may import components, lib, and Server Action modules",
    from: { path: "^app/.+\\.client\\.tsx$" },
    to: {
      path: "^(?:src|app)/",
      pathNot: [
        "^src/components/",
        "^src/lib/",
        "^app/actions\\.ts$|^app/.*/actions\\.ts$",
        "^app/.+\\.client\\.tsx$",
      ],
    },
  },
  {
    name: "client-no-server-only",
    severity: "error",
    comment:
      "T-57 / ARCHITECTURE §4.1: Client Components never import server-only modules, including transitively",
    from: { path: "\\.client\\.tsx$" },
    to: {
      path: ["(?:^|/)node_modules/server-only/", "^server-only(?:/|$)"],
      reachable: true,
    },
  },
  {
    name: "app-actions-imports",
    severity: "error",
    comment:
      "file_structure §2: actions.ts may import platform/actions, module index.ts, and contracts",
    from: { path: "^app/actions\\.ts$|^app/.*/actions\\.ts$" },
    to: {
      path: "^(?:src|app)/",
      pathNot: [
        "^src/platform/actions/",
        "^src/modules/[^/]+/index\\.ts$",
        "^src/contracts/",
        "^app/actions\\.ts$|^app/.*/actions\\.ts$",
      ],
    },
  },
  {
    name: "app-route-imports",
    severity: "error",
    comment:
      "file_structure §2: Agent API and system route handlers may import platform/http, module index.ts, and contracts",
    from: { path: "^app/api/(?:agent|internal|hooks|queues|cron)/" },
    to: {
      path: "^(?:src|app)/",
      pathNot: [
        "^src/platform/http/",
        "^src/modules/[^/]+/index\\.ts$",
        "^src/contracts/",
        "^app/api/(?:agent|internal|hooks|queues|cron)/",
      ],
    },
  },
];

module.exports = {
  forbidden,
  options: {
    doNotFollow: {
      path: "node_modules",
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: "tsconfig.json",
    },
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "require", "node", "default", "types"],
      mainFields: ["module", "main", "types", "typings"],
    },
  },
};
