// @purpose CLI: `pnpm content:zh-examples` → dựng lại các gói ví dụ tách sẵn (vocab-*-eN.json) từ gói chi tiết + chỉ mục ĐANG có trong public/packs/zh (không cần bản xuất gốc), cập nhật manifest (sha256), gói khác giữ nguyên byte
// @standards ADR-0015, SEC-24 (manifest đọc lại là DATA: tên tệp/bộ/cấp phải khớp mẫu an toàn trước khi chạm đĩa)
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { examplesRows } from "./zh-examples-lib.mjs";
import { examplesPack } from "./zh-packs-lib.mjs";

const OUT = resolve(import.meta.dirname, "../../../05-source/frontend/app-classroom/public/packs/zh");
const read = (file) => JSON.parse(readFileSync(join(OUT, file), "utf8"));
const SAFE_FILE = /^[a-z0-9_-]{1,80}\.json$/;
const SAFE_PART = /^[a-z0-9_-]{1,20}$/;
const manifest = read("manifest.json");
for (const p of manifest.packs) {
  const ok = SAFE_FILE.test(p.file) && (p.kind !== "vocab-detail" || (SAFE_PART.test(p.deck) && SAFE_PART.test(p.level) && Number.isInteger(p.part) && p.part >= 0));
  if (!ok) { process.stderr.write(`manifest: unsafe entry ${JSON.stringify(p.file)}
`); process.exit(1); }
}
for (const p of manifest.packs) if (p.kind === "vocab-examples") rmSync(join(OUT, p.file), { force: true });
const packs = [];
let rows = 0;
for (const p of manifest.packs.filter((x) => x.kind !== "vocab-examples")) {
  packs.push(p);
  if (p.kind !== "vocab-detail") continue;
  const index = read(`vocab-${p.deck}-${p.level}.json`).rows;
  const ex = examplesPack(p.deck, p.level, p.part, examplesRows(read(p.file).rows, index));
  writeFileSync(join(OUT, ex.file), ex.json);
  packs.push(ex.entry);
  rows += ex.entry.count;
}
writeFileSync(join(OUT, "manifest.json"), JSON.stringify({ ...manifest, packs }));
process.stdout.write(`zh examples: ${packs.filter((p) => p.kind === "vocab-examples").length} files · ${rows} examples\n`);
