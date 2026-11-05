// @purpose Spec i18n "No missing translations ship": pnpm i18n:check names every bad file + key.
// @standards CC-13
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ROOT, runNode } from "./run-tool";

const CHECK = "00-bootstrap/30-tools/i18n/check.mjs";
const FIXTURE = resolve(ROOT, "06-testing/40-fixtures/hostile/i18n");

describe("No missing translations ship", () => {
  it("Key missing in English", () => {
    const run = runNode(CHECK, ["05-source"], FIXTURE);
    expect(run.code).not.toBe(0);
    const bad = "05-source/pkg-bad/src/i18n/en.json";
    expect(run.output).toContain(`${bad}:b.missing missing`);
    expect(run.output).toContain(`${bad}:b.param params`);
    expect(run.output).toContain(`${bad}:b.empty empty`);
    expect(run.output).toContain(`${bad}:b.extra extra`);
    expect(run.output).toContain("05-source/pkg-noen/src/i18n/en.json missing file");
    expect(run.output).not.toContain("pkg-ok");
  });

  it("clean repository passes", () => {
    const run = runNode(CHECK, ["05-source"], ROOT);
    expect({ code: run.code, output: run.code === 0 ? "" : run.output }).toEqual({ code: 0, output: "" });
  });

  it("check is part of pnpm check", async () => {
    const { readFileSync } = await import("node:fs");
    const pkg = readFileSync(resolve(ROOT, "package.json"), "utf8");
    expect(/"check":\s*"[^"]*i18n:check/.test(pkg)).toBe(true);
  });
});
