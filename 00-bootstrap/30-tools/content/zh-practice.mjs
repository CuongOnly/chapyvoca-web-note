// @purpose CLI: `pnpm content:zh-practice` → dựng lại gói luyện tập theo cấp (practice-sentences/-examples-*.json) từ các gói ĐANG có trong public/packs/zh (mẫu câu, ví dụ tách sẵn, chỉ mục từ vựng), xoá gói luyện tập cũ, cập nhật manifest (sha256); gói khác giữ nguyên byte. `pnpm content:zh` gọi lại bước này sau khi dựng toàn bộ.
// @standards ADR-0015, SEC-24 (manifest đọc lại là DATA: tên tệp/bộ/cấp/khúc khớp mẫu an toàn trước khi chạm đĩa)
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { practicePacks } from "./zh-practice-lib.mjs";

const OUT = resolve(import.meta.dirname, "../../../05-source/frontend/app-classroom/public/packs/zh");
const read = (file) => JSON.parse(readFileSync(join(OUT, file), "utf8"));
const SAFE_FILE = /^[a-z0-9_-]{1,80}\.json$/;
const SAFE_PART = /^[a-z0-9_-]{1,20}$/;
const PRACTICE = new Set(["practice-sentences", "practice-examples"]);
const manifest = read("manifest.json");
for (const p of manifest.packs) {
  const ok = SAFE_FILE.test(p.file) && (p.level === undefined || SAFE_PART.test(p.level)) && (p.deck === undefined || SAFE_PART.test(p.deck));
  if (!ok) { process.stderr.write(`manifest: unsafe entry ${JSON.stringify(p.file)}\n`); process.exit(1); }
}
for (const p of manifest.packs) if (PRACTICE.has(p.kind)) rmSync(join(OUT, p.file), { force: true });
const kept = manifest.packs.filter((p) => !PRACTICE.has(p.kind));

const byLevel = {};
const slot = (level) => (byLevel[level] ??= { sentences: [], examples: [], words: [] });
for (const p of kept) {
  if (p.kind === "sentences") slot(p.level).sentences.push(...read(p.file).rows);
  if (p.kind === "vocab-index") slot(p.level).words.push(...read(p.file).rows.map((r) => r[1]));
}
const examples = kept.filter((p) => p.kind === "vocab-examples" && p.deck === "tu_vung_mau").sort((a, b) => a.part - b.part);
for (const p of examples) slot(p.level).examples.push(...read(p.file).rows);

const files = practicePacks(byLevel);
for (const f of files) writeFileSync(join(OUT, f.file), f.json);
writeFileSync(join(OUT, "manifest.json"), JSON.stringify({ ...manifest, packs: [...kept, ...files.map((f) => f.entry)] }));
const count = (kind) => files.filter((f) => f.entry.kind === kind).reduce((n, f) => n + f.entry.count, 0);
process.stdout.write(`zh practice: ${files.length} files · sentences ${count("practice-sentences")} · examples ${count("practice-examples")}\n`);
