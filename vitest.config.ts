// @purpose Root Vitest config: unit / dom / repo / server projects; skeleton test files are skipped until implemented.
// @standards CC-01
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { defineConfig } from "vitest/config";

const SKELETON = /^\s*\*\s*STATUS: skeleton/m;
const HAS_SUITE = /\b(?:describe|it|test)\(/;

/** Test files that carry the skeleton marker AND contain no suite yet; anything with describe/it/test always runs. */
function skeletonTests(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile() && /\.test\.tsx?$/.test(e.name))
    .map((e) => join(e.parentPath, e.name).replaceAll("\\", "/"))
    .filter((f) => !f.includes("node_modules"))
    .filter((f) => {
      const text = readFileSync(f, "utf8");
      return SKELETON.test(text) && !HAS_SUITE.test(text);
    });
}

const skipped = skeletonTests("05-source");
const base = ["**/node_modules/**", ...skipped];

export default defineConfig({
  test: {
    // Token-lean output for agents: only failures are printed in full.
    reporters: process.env["CI"] ? ["default"] : ["dot"],
    projects: [
      { test: { name: "unit", include: ["05-source/**/test/**/*.test.ts"], exclude: [...base, "**/*.dom.test.ts", "**/*.int.test.ts"], environment: "node" } },
      { test: { name: "dom", include: ["05-source/**/test/**/*.dom.test.ts", "06-testing/10-conformance/**/*.dom.test.ts"], exclude: base, environment: "happy-dom", execArgv: ["--no-experimental-webstorage"] } }, // Node ≥25 có localStorage toàn cục đè lên bản của happy-dom
      { test: { name: "repo", include: ["06-testing/60-repo-gates/**/*.test.ts"], environment: "node", testTimeout: 60_000 } },
      { test: { name: "devices", include: ["06-testing/50-devices/**/*.devices.test.ts", "06-testing/20-e2e/**/*.devices.test.ts"], environment: "node", testTimeout: 60_000, hookTimeout: 60_000 } },
      { test: { name: "server", include: ["05-source/backend/**/test/**/*.int.test.ts"], exclude: base, environment: "node" } },
    ],
  },
});
