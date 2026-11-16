// @purpose Dựng gói nội dung tiếng Trung từ bản xuất SyncLearn (vocabulary/sentences/grammar/readings.json): chuẩn hoá cấp HSK, tách bộ từ thành chỉ mục + khúc chi tiết 500 từ + khúc ví dụ tách sẵn cùng ranh giới (add-practice-examples), sắp xếp ổn định (cùng đầu vào → cùng byte), manifest có sha256. Không đọc mạng, không đọc bí mật.
// @exports buildPacks, levelOf, DETAIL_CHUNK, examplesPack, pack
// @standards ADR-0015, SEC-24 (dữ liệu là DATA), CC (thuần, có test ở 06-testing/60-repo-gates/zh-packs.test.ts)
import { createHash } from "node:crypto";
import { examplesRows } from "./zh-examples-lib.mjs";

export const DETAIL_CHUNK = 500;
const LEVELS = ["1", "2", "3", "4", "5", "6", "7-9"];
const DECKS = ["tu_vung_mau", "luong_tu", "dong_tu_ly_hop", "tu_thuong_mai"];

/** "HSK 3" → "3"; "HSK 7–9" / "HSK 8" → "7-9"; không có số → null. */
export function levelOf(raw) {
  const m = /([1-9])/.exec(raw ?? "");
  if (!m) return null;
  return LEVELS.includes(m[1]) ? m[1] : "7-9";
}

const NA = /^không áp dụng$/i;
const s = (v) => { const t = v == null ? "" : String(v).trim(); return NA.test(t) ? "" : t; }; // "Không áp dụng" = trống (pinyin dự phòng chạy)
const byId = (a, b) => a.id - b.id;

/** Nhóm theo khoá, giữ thứ tự khoá đã cho. */
function groupBy(rows, keyOf) {
  const out = new Map();
  for (const r of rows) {
    const k = keyOf(r);
    if (k == null) continue;
    if (!out.has(k)) out.set(k, []);
    out.get(k).push(r);
  }
  return out;
}

/** Một tệp gói: tên, nội dung JSON (một dòng), mục manifest (dùng chung với zh-practice-lib). */
export function pack(file, entry, body) {
  const json = JSON.stringify(body);
  const ids = (body.rows ?? body.items ?? []).map((r) => (Array.isArray(r) ? r[0] : r.id));
  if (ids.length && ids.every(Number.isInteger) && entry.kind !== "vocab-detail" && entry.kind !== "vocab-examples") Object.assign(entry, { minId: Math.min(...ids), maxId: Math.max(...ids) }); // dải id: tính tiến độ theo góc mà không cần nạp gói
  const sha256 = createHash("sha256").update(json).digest("hex");
  return { file, json, entry: { file, ...entry, sha256 } };
}

/** Gói ví dụ tách sẵn của một khúc. */
export function examplesPack(deck, level, part, rows) {
  return pack(`vocab-${deck}-${level}-e${part}.json`, { kind: "vocab-examples", deck, level, part, count: rows.length }, { v: 1, kind: "vocab-examples", deck, level, part, rows });
}

/** Gói từ vựng của một bộ + cấp: chỉ mục + các khúc chi tiết. */
function vocabPacks(deck, level, rows) {
  const sorted = [...rows].sort(byId);
  const base = `vocab-${deck}-${level}`;
  const index = sorted.map((r) => [r.id, s(r.chinese), s(r.pinyin), s(r.sino_vietnamese), s(r.meaning_vi), s(r.word_type), s(r.lesson)]);
  const out = [pack(`${base}.json`, { kind: "vocab-index", deck, level, count: index.length }, { v: 1, kind: "vocab-index", deck, level, rows: index })];
  for (let part = 0; part * DETAIL_CHUNK < sorted.length; part += 1) {
    const chunk = sorted.slice(part * DETAIL_CHUNK, (part + 1) * DETAIL_CHUNK).map((r) => [r.id, s(r.example), s(r.usage_context)]);
    out.push(pack(`${base}-d${part}.json`, { kind: "vocab-detail", deck, level, part, count: chunk.length }, { v: 1, kind: "vocab-detail", deck, level, part, rows: chunk }));
    out.push(examplesPack(deck, level, part, examplesRows(chunk, index)));
  }
  return out;
}

/** Gói theo cấp cho mẫu câu và ngữ pháp. */
function levelPacks(kind, rows, toRow) {
  const groups = groupBy(rows, (r) => levelOf(r.hsk_level));
  return LEVELS.filter((l) => groups.has(l)).map((level) => {
    const out = groups.get(level).sort(byId).map(toRow);
    return pack(`${kind}-${level}.json`, { kind, level, count: out.length }, { v: 1, kind, level, rows: out });
  });
}

/** Danh sách từ trong bài đọc (chuỗi JSON gốc) → [{word, pinyin, meaning}]. */
function glossaryOf(raw) {
  try {
    const list = JSON.parse(raw ?? "[]");
    return Array.isArray(list) ? list.map((g) => ({ word: s(g.word), pinyin: s(g.pinyin), meaning: s(g.meaning_vi) })) : [];
  } catch {
    return [];
  }
}

/** Gói bài đọc. */
function readingPack(rows) {
  const items = [...rows].sort(byId).map((r) => ({ id: r.id, title: s(r.title_vi), level: levelOf(r.hsk_level), zh: s(r.passage_zh), pinyin: s(r.passage_pinyin), vi: s(r.translation_vi), glossary: glossaryOf(r.vocab_glossary) }));
  return pack("readings.json", { kind: "readings", count: items.length }, { v: 1, kind: "readings", items });
}

/** Từ điển gọn cho tra từ trong câu: [chữ Hán, pinyin, nghĩa, loại từ, Hán Việt], mỗi chữ Hán một dòng (ưu tiên bộ từ vựng chính, cấp thấp). */
function lexiconPack(vocabulary) {
  const order = (r) => DECKS.indexOf(r.deck) * 10 + LEVELS.indexOf(levelOf(r.hsk_level) ?? "7-9");
  const seen = new Map();
  for (const r of [...vocabulary].sort((a, b) => order(a) - order(b) || a.id - b.id)) {
    const zh = s(r.chinese);
    if (zh && !seen.has(zh)) seen.set(zh, [zh, s(r.pinyin), s(r.meaning_vi), s(r.word_type), s(r.sino_vietnamese)]);
  }
  const rows = [...seen.values()].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  return pack("lexicon.json", { kind: "lexicon", count: rows.length }, { v: 1, kind: "lexicon", rows });
}

/** Toàn bộ gói + manifest từ bản xuất. */
export function buildPacks({ vocabulary, sentences, grammar, readings }) {
  const files = [];
  for (const deck of DECKS) {
    const levels = groupBy(vocabulary.filter((r) => r.deck === deck), (r) => levelOf(r.hsk_level));
    for (const level of LEVELS) if (levels.has(level)) files.push(...vocabPacks(deck, level, levels.get(level)));
  }
  files.push(lexiconPack(vocabulary));
  files.push(...levelPacks("sentences", sentences, (r) => [r.id, s(r.chinese), s(r.pinyin), s(r.meaning_vi), s(r.topic)]));
  files.push(...levelPacks("grammar", grammar, (r) => [r.id, s(r.title), s(r.explanation_vi), s(r.examples)]));
  files.push(readingPack(readings));
  const count = (kind) => files.filter((f) => f.entry.kind === kind).reduce((n, f) => n + f.entry.count, 0);
  const manifest = { v: 1, totals: { vocab: count("vocab-index"), sentences: count("sentences"), grammar: count("grammar"), readings: count("readings") }, packs: files.map((f) => f.entry) };
  return { files, manifest };
}
