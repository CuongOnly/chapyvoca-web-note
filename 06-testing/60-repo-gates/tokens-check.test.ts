// @purpose Spec ui-core "Tokens have one source": tokens.css must equal the generator output from tokens.json.
// @standards CC-13
import { copyFileSync, mkdtempSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { ROOT, runNode } from "./run-tool";

const TOOL = "00-bootstrap/30-tools/ui/build-tokens.mjs";
const SRC = resolve(ROOT, "05-source/frontend/ui/src/tokens");

describe("Tokens have one source", () => {
  it("repository tokens.css is current", () => {
    const run = runNode(TOOL, ["--check"], ROOT);
    expect({ code: run.code, output: run.code === 0 ? "" : run.output }).toEqual({ code: 0, output: "" });
  });

  it("Hand-edited CSS", () => {
    const dir = mkdtempSync(join(tmpdir(), "tokens-"));
    copyFileSync(join(SRC, "tokens.json"), join(dir, "tokens.json"));
    copyFileSync(join(SRC, "tokens.css"), join(dir, "tokens.css"));
    appendFileSync(join(dir, "tokens.css"), ":root{--color-primary:#ff0000}\n");
    const run = runNode(TOOL, ["--check", join(dir, "tokens.json"), join(dir, "tokens.css")], ROOT);
    expect(run.code).not.toBe(0);
    expect(run.output).toContain("tokens.css is stale");
  });
});
