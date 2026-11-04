// @purpose Spec "CI enforces the same gate": pull requests run pnpm check, spec:validate and agents:check.
// @standards CC-01
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ROOT } from "./run-tool";

const ci = readFileSync(resolve(ROOT, ".github/workflows/ci.yml"), "utf8").replaceAll("\r\n", "\n");

/** Text of one top-level job block in ci.yml (2-space indented key under `jobs:`). */
function job(name: string): string {
  const start = ci.indexOf(`\n  ${name}:\n`);
  if (start < 0) return "";
  const next = ci.slice(start + 1).search(/\n {2}[a-z][\w-]*:\n/);
  return next < 0 ? ci.slice(start) : ci.slice(start, start + 1 + next);
}

describe("CI enforces the same gate", () => {
  it("Agent config edited by hand", () => {
    expect(ci).toMatch(/on:\s*\n\s+pull_request:/);
    expect(job("agents")).toContain("pnpm agents:check");
  });

  it("pnpm check and spec:validate run on pull requests", () => {
    expect(job("build")).toContain("pnpm check");
    expect(ci).toContain("pnpm spec:validate");
  });
});
