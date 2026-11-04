// @purpose Spec "One command verifies the repository": layering is enforced by dependency-cruiser inside `pnpm check`.
// @standards CC-01
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ROOT, runNode } from "./run-tool";

const DEPCRUISE = "node_modules/dependency-cruiser/bin/dependency-cruiser.mjs";
const CONFIG = resolve(ROOT, ".dependency-cruiser.cjs");

describe("One command verifies the repository", () => {
  it("Boundary violation fails the check", () => {
    const fixture = resolve(ROOT, "06-testing/40-fixtures/hostile/layering");
    const run = runNode(DEPCRUISE, ["--config", CONFIG, "05-source"], fixture);
    expect(run.code).not.toBe(0);
    expect(run.output).toContain("05-source/frontend/games/x/src/index.ts");
    expect(run.output).toContain("05-source/shared/domain/src/secret.ts");
  });

  it("Clean workspace passes (boundary step)", () => {
    const run = runNode(DEPCRUISE, ["--config", CONFIG, "05-source"], ROOT);
    expect(run.output).not.toMatch(/error/i);
    expect(run.code).toBe(0);
  });

  it("Clean workspace passes (check runs every gate)", () => {
    const pkg: { scripts: Record<string, string> } = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8"));
    const check = pkg.scripts["check"] ?? "";
    for (const step of ["typecheck", "lint", "boundaries", "test", "size"]) expect(check).toContain(step);
  });
});
