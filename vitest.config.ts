import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Token-lean output for agents: only failures are printed in full.
    reporters: process.env.CI ? ["default"] : ["dot"],
    projects: [
      { test: { name: "unit", include: ["05-source/**/test/**/*.test.ts"], exclude: ["**/*.dom.test.ts", "**/*.int.test.ts", "**/node_modules/**"], environment: "node" } },
      { test: { name: "dom", include: ["05-source/**/test/**/*.dom.test.ts"], environment: "happy-dom" } },
      { test: { name: "repo", include: ["06-testing/60-repo-gates/**/*.test.ts"], environment: "node", testTimeout: 60_000 } },
      { test: { name: "server", include: ["05-source/backend/**/test/**/*.int.test.ts"], environment: "node" } },
    ],
  },
});
