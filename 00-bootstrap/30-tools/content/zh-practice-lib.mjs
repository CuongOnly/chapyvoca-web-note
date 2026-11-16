// @purpose Dựng gói luyện tập theo cấp (add-practice-progression, thuần — cùng đầu vào → cùng byte): làm sạch (bỏ câu thiếu chữ Hán/pinyin/nghĩa, ví dụ không chứa từ đang học, câu trùng trong cấp; mẫu câu trùng giữa các cấp chỉ giữ ở cấp THẤP nhất) rồi sắp từ dễ đến khó: ít chữ Hán trước, cùng độ dài thì ít chữ vượt cấp (chưa có trong từ vựng các cấp ≤ cấp này) trước, rồi id; chia khúc 1000 câu
// @exports practicePacks, difficulty, PRACTICE_CHUNK
// @standards ADR-0015, ALG (sắp ổn định, không ngẫu nhiên), SEC-24 (dữ liệu là DATA), có test ở 06-testing/60-repo-gates/zh-practice.test.ts
import { pack } from "./zh-packs-lib.mjs";

export const PRACTICE_CHUNK = 1000; // ≤ ~380 KB thô mỗi khúc: phân tích nhanh trên máy yếu (perf review)
const LEVELS = ["1", "2", "3", "4", "5", "6", "7-9"];
const HAN = /[\u3400-\u9fff]/gu;
const ID_STRIDE = 100; // id câu ví dụ = id từ × 100 + thứ tự (khớp app)
const hanOf = (s) => s.match(HAN) ?? [];
const filled = (zh, pinyin, vi) => hanOf(zh).length > 0 && pinyin.trim() !== "" && vi.trim() !== "";

/** Độ khó: [số chữ Hán, số chữ chưa học ở các cấp ≤ cấp này]. */
export function difficulty(zh, known) {
  const han = hanOf(zh);
  return [han.length, han.filter((c) => !known.has(c)).length];
}

/** Sắp [id, zh, pinyin, vi] từ dễ đến khó (ổn định theo id). */
function ordered(rows, known) {
  const keyed = rows.map((r) => ({ r, d: difficulty(r[1], known) }));
  keyed.sort((a, b) => a.d[0] - b.d[0] || a.d[1] - b.d[1] || a.r[0] - b.r[0]);
  return keyed.map((k) => k.r);
}

/** Bỏ câu trùng (giữ lần đầu theo id). */
function unique(rows, taken = new Set()) {
  const out = [];
  for (const r of [...rows].sort((a, b) => a[0] - b[0])) {
    if (taken.has(r[1])) continue;
    taken.add(r[1]);
    out.push(r);
  }
  return out;
}

/** Các khúc gói của một nguồn + cấp. */
function chunks(source, level, rows) {
  const kind = `practice-${source}`;
  const out = [];
  for (let part = 0; part * PRACTICE_CHUNK < rows.length; part += 1) {
    const slice = rows.slice(part * PRACTICE_CHUNK, (part + 1) * PRACTICE_CHUNK);
    out.push(pack(`${kind}-${level}-${part}.json`, { kind, level, part, count: slice.length }, { v: 1, kind, level, part, total: rows.length, rows: slice }));
  }
  return out;
}

/**
 * Gói luyện tập của mọi cấp.
 * @param {Record<string, { sentences: unknown[][]; examples: unknown[][]; words: string[] }>} byLevel — mẫu câu [id, zh, pinyin, vi, …], ví dụ [id từ, zh, pinyin, vi, vị trí từ, nhãn] theo thứ tự khúc, từ vựng (chữ Hán) của cấp
 */
export function practicePacks(byLevel) {
  const files = [];
  const known = new Set();
  const usedSentences = new Set();
  for (const level of LEVELS) {
    const data = byLevel[level];
    if (!data) continue;
    for (const w of data.words) for (const c of hanOf(String(w))) known.add(c);
    const sentences = unique(data.sentences.map((r) => [r[0], String(r[1]), String(r[2]), String(r[3])]).filter((r) => filled(r[1], r[2], r[3])), usedSentences);
    const counter = new Map();
    const examples = data.examples.map((r) => {
      const i = counter.get(r[0]) ?? 0;
      counter.set(r[0], i + 1);
      return { row: [r[0] * ID_STRIDE + i, String(r[1]), String(r[2]), String(r[3])], hit: r[4] };
    }).filter((e) => e.hit !== -1 && filled(e.row[1], e.row[2], e.row[3])).map((e) => e.row);
    files.push(...chunks("sentences", level, ordered(sentences, known)), ...chunks("examples", level, ordered(unique(examples), known)));
  }
  return files;
}
