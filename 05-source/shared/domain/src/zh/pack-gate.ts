/**
 * @file 05-source/shared/domain/src/zh/pack-gate.ts
 * @purpose Luật khoá nội dung tiếng Trung (quyết định chủ dự án 2026-11-15): HSK 1–2 miễn phí; HSK 3 → 7-9 khoá, mỗi góc mở 5 bài/chủ đề đầu làm bản xem trước — đọc cấp từ tên tệp gói, cắt gói thành bản xem trước (từ vựng: 5 "Bài" đầu, tối đa 50 từ; mẫu câu: 5 chủ đề đầu, tối đa 100 câu; ngữ pháp: 5 điểm đầu; luyện dịch: 20 câu đầu phần 0; chi tiết/ví dụ từ: chỉ các từ đã xem trước); thuần, không I/O
 * @exports LOCKED_LEVELS, PREVIEW_GROUPS, packLevelOf, vocabIndexOf, isLockedFile, isLockedLevel, previewIdsOf, previewRows
 * @reuses -
 * @standards CC-01, ALG (thuần, test được), ADR-0019 (máy chủ là nơi quyết định)
 * @change openspec/changes/add-paywall
 */

/** Cấp phải mua gói (HSK 1–2 miễn phí). */
export const LOCKED_LEVELS: readonly string[] = ["3", "4", "5", "6", "7-9"];

/** Số bài / chủ đề / điểm ngữ pháp mở sẵn ở mỗi góc của cấp bị khoá. */
export const PREVIEW_GROUPS = 5;

const PRACTICE_PREVIEW = 20;
const WORD_CAP = 50; // nhiều bộ từ chỉ có MỘT "Bài" cho cả cấp → luôn kẹp bản xem trước ≤ 1 trang từ
const SENTENCE_CAP = 100;
const LESSON_COL = 6;
const TOPIC_COL = 4;
const KINDS = ["practice-sentences-", "practice-examples-", "sentences-", "grammar-"] as const;
const DECK = /^[a-z0-9_]{1,40}$/u;
const PART = /^-[de]?\d{1,3}$/u; // phần "-d0", "-e1", "-10" (có thể không có)
const SUFFIX = ".json";
const VOCAB = "vocab-";
const TOP_LEVEL = "7-9";

/** Phần sau tiền tố loại gói ("3-d0", "7-9-10") + bộ từ (từ vựng) — null nếu không phải gói theo cấp. */
function split(base: string): { readonly deck: string | null; readonly rest: string } | null {
  const kind = KINDS.find((k) => base.startsWith(k));
  if (kind) return { deck: null, rest: base.slice(kind.length) };
  if (!base.startsWith(VOCAB)) return null;
  const tail = base.slice(VOCAB.length);
  const cut = tail.indexOf("-");
  const deck = cut > 0 ? tail.slice(0, cut) : "";
  return DECK.test(deck) ? { deck, rest: tail.slice(cut + 1) } : null;
}

/** Tách tên tệp gói theo cấp: bộ từ (nếu là từ vựng) + cấp; null = không phải gói theo cấp. */
function parse(file: string): { readonly deck: string | null; readonly level: string } | null {
  const s = file.endsWith(SUFFIX) ? split(file.slice(0, -SUFFIX.length)) : null;
  if (!s) return null;
  const level = s.rest.startsWith(TOP_LEVEL) ? TOP_LEVEL : /^[1-6]/u.test(s.rest) ? s.rest.slice(0, 1) : null;
  const part = level === null ? "" : s.rest.slice(level.length);
  return level !== null && (part === "" || PART.test(part)) ? { deck: s.deck, level } : null;
}

/** Cấp HSK của một tệp gói theo cấp ("vocab-tu_vung_mau-3-d0.json" → "3"); tệp không theo cấp (từ điển, bài đọc, manifest…) → null. */
export function packLevelOf(file: string): string | null {
  return parse(file)?.level ?? null;
}

/** Tệp chỉ mục từ vựng cùng bộ + cấp của một tệp chi tiết/ví dụ (null nếu không phải tệp từ vựng). */
export function vocabIndexOf(file: string): string | null {
  const p = parse(file);
  return p?.deck ? `vocab-${p.deck}-${p.level}.json` : null;
}

/** Cấp có bị khoá không. */
export function isLockedLevel(level: string): boolean {
  return LOCKED_LEVELS.includes(level);
}

/** Tệp gói có thuộc cấp bị khoá không (tệp không theo cấp luôn mở). */
export function isLockedFile(file: string): boolean {
  const level = packLevelOf(file);
  return level !== null && isLockedLevel(level);
}

type Row = readonly unknown[];

/** Giữ các dòng thuộc N nhóm đầu tiên (theo thứ tự xuất hiện của cột `col`). */
function firstGroups(rows: readonly Row[], col: number, n: number): Row[] {
  const seen = new Set<unknown>();
  const out: Row[] = [];
  for (const r of rows) {
    const g = r.at(col);
    if (!seen.has(g)) { if (seen.size >= n) break; seen.add(g); }
    out.push(r);
  }
  return out;
}

/** Id các từ được xem trước của một chỉ mục từ vựng. */
export function previewIdsOf(indexRows: readonly Row[]): ReadonlySet<unknown> {
  return new Set(firstGroups(indexRows, LESSON_COL, PREVIEW_GROUPS).slice(0, WORD_CAP).map((r) => r.at(0)));
}

/** Dòng của bản xem trước theo loại gói; `ids` = từ xem trước (cho chi tiết/ví dụ từ vựng). */
export function previewRows(kind: string, rows: readonly Row[], part: number, ids: ReadonlySet<unknown>): Row[] {
  switch (kind) {
    case "vocab-index": return firstGroups(rows, LESSON_COL, PREVIEW_GROUPS).slice(0, WORD_CAP);
    case "vocab-detail": case "vocab-examples": return rows.filter((r) => ids.has(r.at(0)));
    case "sentences": return firstGroups(rows, TOPIC_COL, PREVIEW_GROUPS).slice(0, SENTENCE_CAP);
    case "grammar": return rows.slice(0, PREVIEW_GROUPS);
    case "practice-sentences": case "practice-examples": return part === 0 ? rows.slice(0, PRACTICE_PREVIEW) : [];
    default: return [];
  }
}
