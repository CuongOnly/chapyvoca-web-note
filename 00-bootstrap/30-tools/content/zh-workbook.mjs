// @purpose CLI: `pnpm content:zh-workbook <sổ.xlsx> [--dry]` → gộp câu ví dụ của sổ Excel (sheet đầu) vào gói chi tiết vocab-*-dN.json đang có trong public/packs/zh, cập nhật manifest (sha256), rồi dựng lại gói ví dụ tách sẵn (content:zh-examples) và gói luyện tập (content:zh-practice). --dry chỉ in thống kê.
// @standards ADR-0015, SEC-24 (manifest đọc lại là DATA: tên tệp/bộ/cấp khớp mẫu an toàn trước khi chạm đĩa)
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { pack } from "./zh-packs-lib.mjs";
import { mergeWorkbook } from "./zh-workbook-lib.mjs";

const ROOT = resolve(import.meta.dirname, "../../..");
const OUT = join(ROOT, "05-source/frontend/app-classroom/public/packs/zh");
const SAFE_FILE = /^[a-z0-9_-]{1,80}\.json$/;
const SAFE_PART = /^[a-z0-9_-]{1,20}$/;
const [src, flag] = process.argv.slice(2);
if (!src) { process.stderr.write("usage: pnpm content:zh-workbook <workbook.xlsx> [--dry]\n"); process.exit(2); }

// read-excel-file + pinyin-pro là phụ thuộc của @classplay/content (pnpm không kéo lên gốc)
const req = createRequire(join(ROOT, "05-source/frontend/content/package.json"));
const load = async (id) => import(pathToFileURL(req.resolve(id)).href);
const readXlsxFile = (await load("read-excel-file/node")).default;
const pp = await load("pinyin-pro"); // require.resolve trả bản CJS → hàm nằm trong default
const pinyin = pp.pinyin ?? pp.default.pinyin;
const readings = (ch) => { const r = pinyin(ch, { multiple: true, type: "array", toneType: "none" }); return Array.isArray(r) ? r.map(String) : []; };

const read = (file) => JSON.parse(readFileSync(join(OUT, file), "utf8"));
const manifest = read("manifest.json");
for (const p of manifest.packs) {
  const ok = SAFE_FILE.test(p.file) && (p.deck === undefined || SAFE_PART.test(p.deck)) && (p.level === undefined || SAFE_PART.test(p.level));
  if (!ok) { process.stderr.write(`manifest: unsafe entry ${JSON.stringify(p.file)}\n`); process.exit(1); }
}
const indexes = manifest.packs.filter((p) => p.kind === "vocab-index").map((p) => ({ deck: p.deck, rows: read(p.file).rows }));
const details = manifest.packs.filter((p) => p.kind === "vocab-detail").map((p) => ({ file: p.file, deck: p.deck, entry: p, rows: read(p.file).rows }));
const words = new Set([...read("lexicon.json").rows.map((r) => r[0]), ...indexes.flatMap((i) => i.rows.map((r) => r[1]))]);

const [first] = await readXlsxFile(resolve(src)); // bản 9: [{ sheet, data }] — dùng sheet đầu
const { changed, stats } = mergeWorkbook((first?.data ?? []).slice(1), indexes, details, readings, words);
process.stdout.write(`zh workbook: +${stats.added} examples in ${changed.length} detail files · duplicate ${stats.duplicate} · unaligned pinyin ${stats.unaligned} · too long ${stats.tooLong} · unknown words ${stats.unknownWords}\n`);
if (flag === "--dry") process.exit(0);

const byFile = new Map(details.map((d) => [d.file, d]));
const entries = new Map();
for (const c of changed) {
  const d = byFile.get(c.file);
  const { sha256: _old, ...entry } = d.entry;
  const built = pack(c.file, { ...entry }, { v: 1, kind: "vocab-detail", deck: d.deck, level: d.entry.level, part: d.entry.part, rows: c.rows });
  writeFileSync(join(OUT, c.file), built.json);
  entries.set(c.file, built.entry);
}
writeFileSync(join(OUT, "manifest.json"), JSON.stringify({ ...manifest, packs: manifest.packs.map((p) => entries.get(p.file) ?? p) }));
await import("./zh-examples.mjs");
await import("./zh-practice.mjs");
