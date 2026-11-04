// @purpose Root Vitest config: unit / dom / repo / server projects; skeleton test files are skipped until implemented.
// @standards CC-01
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { defineConfig } from "vitest/config";

const SKELETON = /^\s*\*\s*STATUS: skeleton/m;

/** Test files that still carry the skeleton marker (no suite yet); they start running once a change removes it. */
function skeletonTests(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.test\.tsx?$/.test(e.name))
    .map((e) => join(e.parentPath, e.name).replaceAll("\\", "/"))
    .filter((f) => !f.includes("node_modules") && SKELETON.test(readFileSync(f, "utf8")));
}

const skipped = skeletonTests("05-source");
const base = ["**/node_modules/**", ...skipped];

export default defineConfig({
  test: {
    // Token-lean output for agents: only failures are printed in full.
    reporters: process.env["CI"] ? ["default"] : ["dot"],
    projects: [
      { test: { name: "unit", include: ["05-source/**/test/**/*.test.ts", "05-source/frontend/games/_conformance/**/*.test.ts"], exclude: [...base, "**/*.dom.test.ts", "**/*.int.test.ts"], environment: "node" } },
      { test: { name: "dom", include: ["05-source/**/test/**/*.dom.test.ts"], exclude: base, environment: "happy-dom" } },
      { test: { name: "repo", include: ["06-testing/60-repo-gates/**/*.test.ts"], environment: "node", testTimeout: 60_000 } },
      { test: { name: "server", include: ["05-source/backend/**/test/**/*.int.test.ts"], exclude: base, environment: "node" } },
    ],
  },
});
