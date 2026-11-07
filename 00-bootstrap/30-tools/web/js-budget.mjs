#!/usr/bin/env node
/**
 * @file 00-bootstrap/30-tools/web/js-budget.mjs
 * @purpose Gate ngân sách JS của web app (PERFORMANCE §3: ≤ 250 KB gzip): cộng gzip từng chunk JS ĐÃ BUILD (không bundle lại → không đếm trùng),
 *   gồm shell + mọi game; trừ chunk chỉ tải khi cần có mục đo riêng (KaTeX/mhchem, từ điển pinyin) và Worker nhập file.  pnpm size (sau size-limit)
 * @exports -
 * @reuses node:zlib
 * @standards PERFORMANCE §3, rule 3 (ngân sách là test)
 * @change openspec/changes/rich-text-katex
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const DIR = "05-source/frontend/app-classroom/dist/assets";
const LIMIT_KB = 250;
const EXCLUDE = [/^katex-/u, /^mhchem-/u, /^import\.worker-/u, /^pinyin-/u]; // pinyin: từ điển chỉ tải ở màn luyện nói (ADR-0016), có mục size-limit riêng

const files = readdirSync(DIR).filter((f) => f.endsWith(".js") && !EXCLUDE.some((re) => re.test(f)));
if (files.length === 0) { console.error("js-budget: no built chunks — run pnpm build first"); process.exit(1); }
const sizes = files.map((f) => [f, gzipSync(readFileSync(join(DIR, f)), { level: 9 }).length / 1024]).sort((a, b) => b[1] - a[1]);
const total = sizes.reduce((s, [, kb]) => s + kb, 0);
console.log(`js-budget: ${total.toFixed(1)} KB gzip / ${String(LIMIT_KB)} KB (${String(files.length)} chunks; largest: ${sizes.slice(0, 3).map(([f, kb]) => `${f} ${kb.toFixed(1)}`).join(", ")})`);
if (total > LIMIT_KB) { console.error(`js-budget: over by ${(total - LIMIT_KB).toFixed(1)} KB`); process.exit(1); }
