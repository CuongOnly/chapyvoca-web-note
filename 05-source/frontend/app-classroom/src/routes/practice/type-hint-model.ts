/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/type-hint-model.ts
 * @purpose Phần thuần của gợi ý khi GÕ câu Luyện dịch (chủ dự án 2026-11-30): thời gian chờ gợi ý theo độ dài đáp án (≤ 8 chữ: 7 s; dài hơn: nhanh dần, tối thiểu 4 s — câu ngắn không chờ quá lâu, câu dài gợi ý dày hơn), đoạn đầu đã gõ đúng, chữ gõ sai theo vị trí, cụm từ kế tiếp (chữ Hán + pinyin) bắt đầu từ chỗ còn thiếu
 * @exports HintWord, HINT_BASE_MS, HINT_MIN_MS, hintDelayMs, matchedPrefix, wrongMarks, nextWords, buildHintWords
 * @reuses -
 * @standards ALG (thuần, test được), CC-01
 * @change openspec/changes/upgrade-translate-hints
 */

/** Một cụm từ của đáp án để gợi ý: chữ Hán, pinyin, vị trí chữ Hán đầu tiên (đếm theo chữ Hán). */
export interface HintWord { readonly zh: string; readonly pinyin: string; readonly start: number }

/** Chờ mặc định trước khi gợi ý (câu ngắn). */
export const HINT_BASE_MS = 7000;
/** Chờ ngắn nhất (câu rất dài). */
export const HINT_MIN_MS = 4000;
const SHORT = 8;
const STEP_MS = 250;
const HAN = /\p{Script=Han}/u;

/** Thời gian chờ gợi ý theo số chữ Hán của đáp án: ≤ 8 chữ → 7 s; mỗi chữ thêm bớt 0,25 s; không dưới 4 s. */
export function hintDelayMs(hanCount: number): number {
  return Math.max(HINT_MIN_MS, HINT_BASE_MS - Math.max(0, hanCount - SHORT) * STEP_MS);
}

/** Số chữ đầu đã gõ đúng liên tiếp (so từng vị trí). */
export function matchedPrefix(typed: readonly string[], target: readonly string[]): number {
  let n = 0;
  while (n < typed.length && n < target.length && typed.at(n) === target.at(n)) n += 1;
  return n;
}

/** Chữ đã gõ sai theo vị trí (true = sai; gõ thừa quá đáp án cũng sai). */
export function wrongMarks(typed: readonly string[], target: readonly string[]): boolean[] {
  return typed.map((c, i) => c !== target.at(i));
}

/** `count` cụm từ kế tiếp tính từ chữ Hán thứ `from` (cụm đang gõ dở cũng hiện cả cụm). */
export function nextWords(words: readonly HintWord[], from: number, count: number): HintWord[] {
  const first = words.findIndex((w) => w.start + Array.from(w.zh).length > from);
  return first < 0 || count <= 0 ? [] : words.slice(first, first + count);
}

/** Dựng cụm từ gợi ý: theo cách tách đã soạn (`tokens`) nếu có, không thì từng chữ; pinyin = âm tiết đã căn của các chữ, thiếu thì `fallback(cụm)`. */
export function buildHintWords(zh: string, tokens: readonly string[] | null, syllables: readonly (string | null)[] | null, fallback: (word: string) => string): HintWord[] {
  const chars = Array.from(zh.normalize("NFC"));
  const han: { readonly ch: string; readonly syl: string | null }[] = [];
  chars.forEach((ch, i) => { if (HAN.test(ch)) han.push({ ch, syl: syllables?.at(i) ?? null }); });
  const sizes = tokens ? tokens.map((t) => Array.from(t).filter((c) => HAN.test(c)).length).filter((n) => n > 0) : han.map(() => 1);
  const out: HintWord[] = [];
  let at = 0;
  for (const size of sizes) {
    const part = han.slice(at, at + size);
    if (part.length === 0) break;
    const word = part.map((p) => p.ch).join("");
    const pinyin = part.every((p) => p.syl) ? part.map((p) => p.syl).join("") : fallback(word);
    out.push({ zh: word, pinyin, start: at });
    at += size;
  }
  return out;
}
