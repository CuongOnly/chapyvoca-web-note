// @purpose Package boundaries: mirrors AGENTS.md "Layering" one-to-one; `pnpm boundaries` (inside `pnpm check`) fails on any violation.
// @standards CC-01, TS-07
/** Layer folder (under 05-source/) → layers it may import besides itself. */
const LAYERS = {
  "shared/contracts": [],
  "shared/schemas": ["shared/contracts"],
  "shared/domain": ["shared/contracts", "shared/schemas"],
  "frontend/content": ["shared/contracts", "shared/schemas", "shared/domain"],
  "frontend/storage": ["shared/contracts", "shared/schemas", "shared/domain"],
  "frontend/engine-kit": ["shared/contracts", "shared/schemas"],
  "frontend/ui": ["shared/contracts", "frontend/engine-kit"],
  "frontend/api-client": ["shared/contracts", "shared/schemas", "frontend/storage"],
  "frontend/games/[^/]+": ["shared/contracts", "frontend/engine-kit", "frontend/ui"],
  "frontend/app-admin": ["shared/contracts", "shared/schemas", "frontend/api-client", "frontend/engine-kit", "frontend/ui", "frontend/storage"], // ADR-0013 §5
};
const esc = (p) => p.replaceAll("/", "\\/");
const SRC = "^05-source\\/";

/** One rule per layer: anything inside 05-source that is not itself or an allowed layer is forbidden. */
const layerRules = Object.entries(LAYERS).map(([layer, allowed]) => ({
  name: `layer-${layer.replace(/[^a-z-]+/g, "-").replace(/-+$/, "")}`,
  comment: `${layer} may import only: ${allowed.join(", ") || "nothing"} (AGENTS.md Layering)`,
  severity: "error",
  from: { path: `${SRC}(${esc(layer)})\\/` },
  to: {
    path: SRC,
    pathNot: [`${SRC}$1\\/`, ...allowed.map((a) => `${SRC}${esc(a)}\\/`)],
  },
}));

module.exports = {
  forbidden: [
    ...layerRules,
    {
      name: "classroom-not-admin",
      comment: "ADR-0013 §5: the classroom app never imports (or downloads) admin code",
      severity: "error",
      from: { path: "^05-source/frontend/(app-classroom|games|ui|engine-kit|content|storage|api-client)/" },
      to: { path: "^05-source/frontend/app-admin/" },
    },
    {
      name: "testing-is-dev-only",
      comment: "05-source/shared/testing is never imported by runtime code",
      severity: "error",
      from: { path: SRC, pathNot: ["\\/test\\/", "\\.test\\.tsx?$", `${SRC}shared\\/testing\\/`, "_conformance\\/"] },
      to: { path: `${SRC}shared\\/testing\\/` },
    },
    {
      name: "no-unresolvable",
      comment: "Import that cannot be resolved (e.g. a workspace package not declared in package.json)",
      severity: "error",
      from: { path: SRC },
      to: { couldNotResolve: true, pathNot: "^virtual:pwa-register$" }, // module ảo do vite-plugin-pwa sinh lúc build (pwa-offline)
    },
    {
      name: "no-circular",
      severity: "error",
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    exclude: { path: "(^|/)(dist|dist-ssr|dist-sourcemaps)/" }, // build output, not source
    tsPreCompilationDeps: true,
    enhancedResolveOptions: { exportsFields: ["exports"], conditionNames: ["import", "types", "default"], extensions: [".ts", ".tsx", ".js"] },
    reporterOptions: { text: { highlightFocused: true } },
  },
};
