// @purpose CLI: `pnpm content:zh-careers <ĐSDS.xlsx> [--dry]` → dựng lại gói Học theo nghề nghiệp (public/packs/zh/careers/*.json + index.json) từ careers-topics.json, sổ từ công sở ĐSDS (sheet đầu) và kho câu ví dụ ĐANG có trong public/packs/zh (gồm ví dụ đã gộp từ Workbook2 bằng content:zh-workbook). Bài keep (viết tay) giữ nguyên. --dry chỉ in thống kê.
// @standards ADR-0015, SEC-24 (manifest đọc lại là DATA: tên tệp khớp mẫu an toàn)
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { attachDialogues, buildCareers, dsdsEntries } from "./zh-careers-lib.mjs";

const ROOT = resolve(import.meta.dirname, "../../..");
const OUT = join(ROOT, "05-source/frontend/app-classroom/public/packs/zh");
const SAFE_FILE = /^[a-z0-9_-]{1,80}\.json$/;
const [src, flag] = process.argv.slice(2);
if (!src) { process.stderr.write("usage: pnpm content:zh-careers <ĐSDS.xlsx> [--dry]\n"); process.exit(2); }

const req = createRequire(join(ROOT, "05-source/frontend/content/package.json"));
const load = async (id) => import(pathToFileURL(req.resolve(id)).href);
const readXlsxFile = (await load("read-excel-file/node")).default;
const pp = await load("pinyin-pro");
const pinyin = pp.pinyin ?? pp.default.pinyin;
const readings = (ch) => { const r = pinyin(ch, { multiple: true, type: "array", toneType: "none" }); return Array.isArray(r) ? r.map(String) : []; };

const read = (file) => JSON.parse(readFileSync(join(OUT, file), "utf8"));
const manifest = read("manifest.json");
if (manifest.packs.some((p) => !SAFE_FILE.test(p.file))) { process.stderr.write("manifest: unsafe entry\n"); process.exit(1); }
const of = (kind) => manifest.packs.filter((p) => p.kind === kind);

// từ điển: bộ từ vựng mẫu trước (nghĩa chuẩn), rồi các bộ khác, rồi từ điển tra từ
const dict = new Map();
const decks = of("vocab-index").sort((a, b) => Number(b.deck === "tu_vung_mau") - Number(a.deck === "tu_vung_mau"));
for (const p of decks) for (const r of read(p.file).rows) if (!dict.has(r[1])) dict.set(r[1], { pinyin: r[2], meaning: r[4], type: r[5] });
for (const r of read("lexicon.json").rows) if (!dict.has(r[0]) && r[1]) dict.set(r[0], { pinyin: r[1], meaning: r[2], type: r[3] });

// kho câu: mẫu câu (đã chọn lọc) trước, rồi câu ví dụ của từ vựng
const sentences = [];
for (const p of of("sentences")) for (const r of read(p.file).rows) sentences.push({ zh: r[1], pinyin: r[2], vi: r[3] });
for (const p of of("vocab-examples")) for (const r of read(p.file).rows) sentences.push({ zh: r[1], pinyin: r[2], vi: r[3] });

const [first] = await readXlsxFile(resolve(src));
const dsds = dsdsEntries(first?.data ?? []);
for (const s of dsds.sentences) if (s.vi) sentences.unshift({ zh: s.zh, pinyin: pinyin(s.zh, { toneType: "symbol" }), vi: s.vi }); // câu trong sổ: pinyin tự động

const index = read("careers/index.json");
const oldPacks = new Map(index.items.map((c) => { try { return [c.id, read(`careers/${c.id}.json`)]; } catch { return [c.id, undefined]; } }));
const topics = JSON.parse(readFileSync(join(import.meta.dirname, "careers-topics.json"), "utf8"));
const { index: nextIndex, packs, report } = buildCareers(topics, index, oldPacks, dsds.words, dict, sentences, readings, (zh) => pinyin(zh, { toneType: "symbol", type: "array" }).join(""));
const dialogued = attachDialogues(packs, JSON.parse(readFileSync(join(import.meta.dirname, "careers-dialogues.json"), "utf8"))); // hội thoại A/B viết tay — cùng bước dựng nên không mất khi dựng lại

for (const p of packs) {
  const lessons = p.lessons.map((l) => `${l.id} ${String(l.vocab.length)}w/${String(l.phrases.length)}s`).join(", ");
  process.stdout.write(`${p.id}: ${lessons}\n`);
}
process.stdout.write(`zh careers: ${String(packs.length)} careers · ${String(packs.reduce((n, p) => n + p.lessons.length, 0))} lessons · ĐSDS ${String(dsds.words.length)} words · missing seeds ${String(report.missing.length)} (${report.missing.join(" ")}) · matched sentences ${report.matched.join(",")} · dialogues ${String(dialogued)} lessons · empty ${report.empty.join(" ") || "-"}\n`);
if (flag === "--dry") process.exit(0);
for (const p of packs) writeFileSync(join(OUT, `careers/${p.id}.json`), `${JSON.stringify(p)}\n`);
writeFileSync(join(OUT, "careers/index.json"), `${JSON.stringify(nextIndex, null, 1)}\n`);
