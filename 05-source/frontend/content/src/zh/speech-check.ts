/**
 * @file 05-source/frontend/content/src/zh/speech-check.ts
 * @purpose Soát lỗi phát âm (thuần, dùng pinyin-pro — ADR-0016): chuyển câu mẫu và câu máy nghe được sang pinyin theo ngữ cảnh (đa âm 银行/行长 đúng), căn chỉnh theo âm không thanh (LCS — chữ đồng âm coi là cùng âm), rồi phân loại từng chữ mẫu: đúng / sai thanh điệu (hiện thanh đúng + thanh đã nói) / thiếu; chọn phương án nghe tốt nhất
 * @exports SpeechMark, SpeechStatus, SpeechCheck, checkSpeech, bestOf, hanChars
 * @reuses pinyin-pro (MIT)
 * @standards CC-01 (thuần, có test), rule 6 (đếm phần đúng, không điểm trừ), ADR-0015, ADR-0016
 * @change openspec/changes/zh-learning-plus
 */
import { pinyin } from "pinyin-pro";

/** Trạng thái một chữ mẫu. */
export type SpeechStatus = "ok" | "tone" | "missing";
/** Một chữ của câu mẫu. */
export interface SpeechMark { readonly char: string; readonly pinyin: string; readonly status: SpeechStatus; readonly heardPinyin: string }
/** Kết quả soát. */
export interface SpeechCheck { readonly marks: readonly SpeechMark[]; readonly correct: number; readonly toneSlips: number; readonly total: number; readonly heard: string }

interface Syl { readonly mark: string; readonly base: string; readonly tone: string }

const HAN = /\p{Script=Han}/u;
const DIGITS = "〇一二三四五六七八九";
const NEUTRAL = "5";

/** Chuẩn hoá: số Ả Rập → chữ số Hán, bỏ mọi thứ không phải chữ Hán. */
export function hanChars(s: string): string[] {
  return Array.from(s.replace(/[0-9]/g, (d) => DIGITS.charAt(Number(d)))).filter((c) => HAN.test(c));
}

/** Âm tiết của từng chữ (theo ngữ cảnh cả câu). */
function syllables(chars: readonly string[]): Syl[] {
  if (chars.length === 0) return [];
  const text = chars.join("");
  const marks = pinyin(text, { type: "array" });
  const nums = pinyin(text, { type: "array", toneType: "num" });
  return chars.map((_, i) => {
    const num = nums.at(i) ?? "";
    const tone = /[1-5]$/.exec(num)?.[0] ?? NEUTRAL;
    return { mark: marks.at(i) ?? "", base: num.replace(/[1-5]$/, ""), tone };
  });
}

const sameBase = (x: Syl | undefined, y: Syl | undefined): boolean => x !== undefined && x.base === y?.base;

/** Bảng LCS theo âm không thanh. */
function lcs(a: readonly Syl[], b: readonly Syl[]): (i: number, j: number) => number {
  const t = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  const at = (i: number, j: number): number => t.at(i)?.at(j) ?? 0;
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) t.at(i)?.splice(j, 1, sameBase(a.at(i), b.at(j)) ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1)));
  }
  return at;
}

/** Ghép cặp chữ mẫu ↔ chữ nghe (LCS); trả chỉ số chữ nghe của từng chữ mẫu (-1 = thiếu). */
function align(a: readonly Syl[], b: readonly Syl[]): number[] {
  const at = lcs(a, b);
  const pair = a.map(() => -1);
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (sameBase(a.at(i), b.at(j))) { pair.splice(i, 1, j); i += 1; j += 1; } else if (at(i + 1, j) >= at(i, j + 1)) i += 1; else j += 1;
  }
  return pair;
}

/** Trạng thái một chữ: cùng âm + cùng thanh (thanh nhẹ dễ dãi) = đúng; cùng âm khác thanh = sai thanh. */
function statusOf(want: Syl, got: Syl | undefined): SpeechStatus {
  if (!got) return "missing";
  return want.tone === got.tone || want.tone === NEUTRAL || got.tone === NEUTRAL ? "ok" : "tone";
}

/** Soát một lần nghe. */
export function checkSpeech(target: string, heard: string): SpeechCheck {
  const want = hanChars(target);
  const a = syllables(want);
  const b = syllables(hanChars(heard));
  const pair = align(a, b);
  const marks = want.map((char, i): SpeechMark => {
    const w = a.at(i) ?? { mark: "", base: "", tone: NEUTRAL };
    const j = pair.at(i) ?? -1;
    const got = j < 0 ? undefined : b.at(j); // at(-1) sẽ lấy phần tử CUỐI — phải chặn
    return { char, pinyin: w.mark, status: statusOf(w, got), heardPinyin: got?.mark ?? "" };
  });
  return { marks, correct: marks.filter((m) => m.status === "ok").length, toneSlips: marks.filter((m) => m.status === "tone").length, total: marks.length, heard };
}

/** Phương án nghe khớp nhất trong các phương án máy đưa ra. */
export function bestOf(target: string, alternatives: readonly string[]): SpeechCheck {
  const checks = alternatives.map((h) => checkSpeech(target, h));
  return checks.reduce((best, c) => (c.correct > best.correct ? c : best), checks.at(0) ?? checkSpeech(target, ""));
}
