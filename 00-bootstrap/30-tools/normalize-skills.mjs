// Strip `metadata:` blocks from .rulesync/skills/*/SKILL.md frontmatter.
// Why: Codex drops `metadata` while Antigravity keeps it, and both write .agents/skills/,
// so `rulesync generate --check` would always report drift (see 00-bootstrap/LESSONS.md, 2026-11-03).
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = ".rulesync/skills";
let changed = 0;
for (const dir of readdirSync(root, { withFileTypes: true })) {
  if (!dir.isDirectory()) continue;
  const file = join(root, dir.name, "SKILL.md");
  if (!existsSync(file)) continue;
  const src = readFileSync(file, "utf8");
  const out = src.replace(/^metadata:\n(?:[ \t]+.*\n)+/m, "");
  if (out !== src) { writeFileSync(file, out); changed++; }
}
console.log(`normalize-skills: ${changed} file(s) updated`);
