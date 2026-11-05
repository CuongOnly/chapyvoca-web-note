// @purpose Spec host-shell "The production bundle exposes no secrets": scan-bundle fails on secret-shaped content and names the file.
// @standards SEC-10, SEC-14, CC-13
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { ROOT } from "./run-tool";

const TOOL = join(ROOT, "00-bootstrap/30-tools/security/scan-bundle.mjs");

/** Build a throw-away dist folder (never committed, so gitleaks never sees these strings). */
function dist(files: Readonly<Record<string, string>>): string {
  const dir = mkdtempSync(join(tmpdir(), "dist-"));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(dir, name, ".."), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  return dir;
}

function scan(dir: string, env: Readonly<Record<string, string>> = {}): { code: number; out: string } {
  const r = spawnSync(process.execPath, [TOOL, dir], { encoding: "utf8", env: { ...process.env, ...env } });
  return { code: r.status ?? 1, out: `${r.stdout}${r.stderr}` };
}

const scheme = ["postgres", "ql"].join("");
const keyHeader = ["-----BEGIN", "PRIVATE KEY-----"].join(" ");

describe("The production bundle exposes no secrets", () => {
  it("clean bundle passes", () => {
    expect(scan(dist({ "assets/index.js": "console.log('ChapyVoca')", "index.html": "<!doctype html>" })).code).toBe(0);
  });

  it.each([
    ["connection string", `const u="${scheme}://u:p@db.example.invalid/x";`],
    ["private key", `const k="${keyHeader}\nAAAA";`],
    ["source map comment", "x();\n//# sourceMappingURL=index.js.map"],
    ["JWT", `const t="${["eyJhbGciOiJIUzI1NiJ9", "eyJzdWIiOiJmaXh0dXJlIn0", ["c2lnbmF0", "dXJlLWZp", "eHR1cmU"].join("")].join(".")}";`],
    ["password assignment", `const cfg={${["pass", "word"].join("")}:"fixture-not-real-123"};`],
    ["bearer token", `h.Authorization="Bearer ${"f".repeat(32)}";`],
  ])("Secret-shaped value in the bundle: %s", (_name, js) => {
    const r = scan(dist({ "assets/index.js": js }));
    expect(r.code).not.toBe(0);
    expect(r.out).toContain("assets/index.js");
  });

  it("value of a server secret variable listed in SCAN_SECRET_VARS", () => {
    const value = `fixture-${"x".repeat(24)}`;
    const r = scan(dist({ "assets/a.js": `fetch("/x?k=${value}")` }), { SCAN_SECRET_VARS: "FAKE_SERVER_SECRET", FAKE_SERVER_SECRET: value });
    expect(r.code).not.toBe(0);
    expect(r.out).toContain("FAKE_SERVER_SECRET");
    expect(r.out).not.toContain(value); // never print the secret itself
  });
});
