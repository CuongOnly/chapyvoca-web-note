// @purpose CLI: `pnpm content:zh-gaps` → quét mẫu câu + câu ví dụ trong app-classroom/public/packs/zh, ghi danh sách "Từ còn thiếu" cho trang quản trị (app-admin/public/data/zh-gaps.json); pinyin theo câu (alignPinyin + pinyin-pro), không gọi mạng
// @standards ADR-0015, SEC-24
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { alignPinyin } from "../../../05-source/frontend/content/src/zh/align-pinyin.ts";
import { charReadings, pinyinOf } from "../../../05-source/frontend/content/src/zh/pinyin-of.ts";
import { buildGaps } from "./zh-gaps-lib.mjs";

const PACKS = resolve(import.meta.dirname, "../../../05-source/frontend/app-classroom/public/packs/zh");
const OUT = resolve(import.meta.dirname, "../../../05-source/frontend/app-admin/public/data");
const read = (f) => JSON.parse(readFileSync(join(PACKS, f), "utf8"));
const files = readdirSync(PACKS);
const rowsOf = (re) => files.filter((f) => re.test(f)).flatMap((f) => read(f).rows);
const sentences = [
  ...rowsOf(/^sentences-.+\.json$/).map((r) => ({ zh: r[1], pinyin: r[2], vi: r[3] })),
  ...rowsOf(/^vocab-.+-e\d+\.json$/).map((r) => ({ zh: r[1], pinyin: r[2], vi: r[3] })),
];
const vocab = rowsOf(/^vocab-[a-z_]+-[0-9-]+\.json$/).map((r) => ({ zh: r[1], hanViet: r[3] }));
const { rows, examples } = buildGaps({ lexicon: read("lexicon.json").rows, vocab, sentences, align: (zh, py) => alignPinyin(zh, py, charReadings), readingOf: (c) => pinyinOf(c) });
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "zh-gaps.json"), JSON.stringify({ v: 1, kind: "zh-gaps", rows, examples }));
process.stdout.write(`zh gaps: ${String(rows.length)} entries from ${String(sentences.length)} sentences\n`);
