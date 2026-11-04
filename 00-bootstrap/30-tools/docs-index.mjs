#!/usr/bin/env node
// Regenerate 09-docs/INDEX.md: one link per Markdown file, grouped by top-level area (00-…10-, openspec).
// Usage: node 00-bootstrap/30-tools/docs-index.mjs [--check]   (--check exits 1 when INDEX.md is stale; used in CI/lefthook)
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";

const SKIP = new Set(["node_modules", ".git", ".claude", ".agents", ".codex", ".antigravity", ".rulesync", "archive"]);
const OUT = "09-docs/INDEX.md";

/** Recursively list .md files, skipping generated/tool folders and per-package CLAUDE.md stubs. */
function walk(dir, acc = []) {
  for (const name of readdirSync(dir).sort()) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, acc);
    else if (name.endsWith(".md") && name !== "CLAUDE.md") acc.push(relative(".", p).replaceAll("\\", "/"));
  }
  return acc;
}
/** First heading or first line, trimmed, as the link title. */
function title(file) {
  const line = readFileSync(file, "utf8").split("\n").find((l) => l.trim()) ?? file;
  return line.replace(/^#+\s*/, "").slice(0, 90);
}

const files = walk(".").filter((f) => f !== OUT);
const groups = new Map();
for (const f of files) {
  const top = f.includes("/") ? f.split("/")[0] : "(root)";
  if (!groups.has(top)) groups.set(top, []);
  groups.get(top).push(f);
}
let md = "# 09-docs — Mục lục mọi tài liệu (tự sinh, đừng sửa tay)\n\n";
md += "> Sinh bằng `pnpm docs:index`. Agent dùng file này để tìm đúng tài liệu thay vì mở từng thư mục.\n";
for (const [top, list] of [...groups].sort()) {
  md += `\n## ${top}\n` + list.map((f) => `- [${title(f)}](../${f})`).join("\n") + "\n";
}
if (process.argv.includes("--check")) {
  const cur = existsSync(OUT) ? readFileSync(OUT, "utf8") : "";
  if (cur !== md) { console.error("09-docs/INDEX.md is stale: run pnpm docs:index"); process.exit(1); }
  console.log("docs index up to date");
} else {
  writeFileSync(OUT, md);
  console.log(`wrote ${OUT}: ${files.length} documents`);
}
