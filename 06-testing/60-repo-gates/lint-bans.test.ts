// @purpose Spec "One command verifies the repository": the lint step rejects banned APIs (SEC-24, ALG-03, CC-04).
// @standards CC-01
import { resolve } from "node:path";
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";
import { ROOT } from "./run-tool";

const FIXTURE = resolve(ROOT, "06-testing/40-fixtures/hostile/lint");

async function ruleIds(): Promise<string[]> {
  const eslint = new ESLint({ cwd: FIXTURE, overrideConfigFile: resolve(ROOT, "eslint.config.js"), ignore: false });
  const [result] = await eslint.lintFiles(["05-source/shared/domain/src/banned.ts"]);
  return (result?.messages ?? []).map((m) => `${m.ruleId ?? "fatal"}:${String(m.line)}`);
}

describe("One command verifies the repository", () => {
  it("Boundary violation fails the check (banned APIs in domain)", async () => {
    const ids = await ruleIds();
    expect(ids).toContain("no-restricted-syntax:3"); // innerHTML
    expect(ids).toContain("no-eval:4");
    expect(ids.filter((id) => id === "no-restricted-properties:5")).toHaveLength(2); // Math.random + Date.now
  });
});
