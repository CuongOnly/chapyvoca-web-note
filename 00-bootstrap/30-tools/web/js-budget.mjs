#!/usr/bin/env node
/**
 * @file 00-bootstrap/30-tools/web/js-budget.mjs
 * @purpose Gate ngân sách JS của web app (PERFORMANCE §3: shell = console + stage ≤ 250 KB gzip; mỗi game đo riêng bằng size-limit; Góc học tập + khu trò chơi tiếng Trung — chunk zone-* — ≤ 120 KB): cộng gzip từng chunk JS ĐÃ BUILD (không bundle lại → không đếm trùng);
 *   chunk game (mọi nguồn trong source map thuộc 05-source/frontend/games/) tách khỏi shell — quyết định chủ dự án 2026-11-17; trừ chunk chỉ tải khi cần có mục đo riêng (KaTeX/mhchem, từ điển pinyin) và Worker nhập file.  pnpm size (sau size-limit)
 * @exports -
 * @reuses node:zlib
 * @standards PERFORMANCE §3, rule 3 (ngân sách là test)
 * @change openspec/changes/rich-text-katex
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const DIR = "05-source/frontend/app-classroom/dist/assets";
const MAPS = "05-source/frontend/app-classroom/dist-sourcemaps/assets";
const GAME_SRC = /(?:^|\/)games\/[a-z0-9-]+\/src\//u; // nguồn trong map là đường dẫn tương đối "../../../games/<id>/src/…"
const LIMIT_KB = 250;
const ZH_LIMIT_KB = 120; // Góc học tập + khu trò chơi tiếng Trung (chunk zone-*), PERFORMANCE §3
const EXCLUDE = [/^katex-/u, /^mhchem-/u, /^import\.worker-/u, /^lexicon\.worker-/u, /^pinyin-/u]; // chỉ tải khi cần, có mục đo riêng (ADR-0016)
const ZH = /^zone-/u; // nhóm chunk khai báo ở vite.config (zone-learn, zone-arcade)

/** Chunk của một game: source map có và MỌI nguồn nằm trong frontend/games/ (game có ngân sách riêng trong .size-limit.json). */
function isGame(file) {
  try {
    const sources = JSON.parse(readFileSync(join(MAPS, file + ".map"), "utf8")).sources ?? [];
    return sources.length > 0 && sources.every((p) => GAME_SRC.test(p));
  } catch { return false; }
}

const files = readdirSync(DIR).filter((f) => f.endsWith(".js") && !EXCLUDE.some((re) => re.test(f)));
if (files.length === 0) { console.error("js-budget: no built chunks — run pnpm build first"); process.exit(1); }
const sizes = files.map((f) => [f, gzipSync(readFileSync(join(DIR, f)), { level: 9 }).length / 1024]).sort((a, b) => b[1] - a[1]);
const sum = (list) => list.reduce((s, [, kb]) => s + kb, 0);
const games = sizes.filter(([f]) => !ZH.test(f) && isGame(f));
const shell = sizes.filter(([f]) => !ZH.test(f) && !isGame(f));
const zh = sizes.filter(([f]) => ZH.test(f));
const total = sum(shell);
const zhTotal = sum(zh);
console.log(`js-budget: shell ${total.toFixed(1)} KB gzip / ${String(LIMIT_KB)} KB (${String(shell.length)} chunks; largest: ${shell.slice(0, 3).map(([f, kb]) => `${f} ${kb.toFixed(1)}`).join(", ")})`);
console.log(`js-budget: games ${String(games.length)} chunks đo riêng bằng size-limit (${games.map(([f, kb]) => `${f} ${kb.toFixed(1)}`).join(", ")})`);
console.log(`js-budget: zh ${zhTotal.toFixed(1)} KB gzip / ${String(ZH_LIMIT_KB)} KB (${zh.map(([f, kb]) => `${f} ${kb.toFixed(1)}`).join(", ")})`);
if (total > LIMIT_KB) { console.error(`js-budget: shell over by ${(total - LIMIT_KB).toFixed(1)} KB`); process.exit(1); }
if (zhTotal > ZH_LIMIT_KB) { console.error(`js-budget: zh over by ${(zhTotal - ZH_LIMIT_KB).toFixed(1)} KB`); process.exit(1); }
