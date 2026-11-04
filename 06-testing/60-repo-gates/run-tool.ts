// @purpose Test helper: run a repo CLI tool (node script) in a given folder and capture exit code + output.
// @exports runNode, ROOT
// @standards CC-01, TS-02
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

/** Absolute path of the repository root. */
export const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");

/** Result of one tool run. */
export interface ToolRun { readonly code: number; readonly output: string }

/** Run `node <script> ...args` with `cwd`; never throws, returns code + stdout/stderr. */
export function runNode(script: string, args: readonly string[], cwd: string): ToolRun {
  const r = spawnSync(process.execPath, [resolve(ROOT, script), ...args], { cwd, encoding: "utf8" });
  return { code: r.status ?? 1, output: `${r.stdout}${r.stderr}` };
}
