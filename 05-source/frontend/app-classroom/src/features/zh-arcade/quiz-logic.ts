/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/quiz-logic.ts
 * @purpose Câu hỏi của 7 trò mới (thuần, test được, xáo bằng Rng tiêm vào): Tìm chữ Hán (nghĩa → chữ), Đúng hay Sai (chữ + nghĩa thật/giả 50 %), Điền chữ còn thiếu (che 1 chữ của từ 2–4 chữ, nhiễu = chữ khác), Bắt thanh điệu (pinyin đúng + 3 bản đổi dấu thanh một âm), câu hỗn hợp cho Thử thách 60 giây, lượt Đập chuột chũi (nghĩa đích + chữ nhiễu), vòng Xếp chữ thành từ (chữ Hán xáo); đáp án không bao giờ mơ hồ (nhiễu khác hẳn đáp án)
 * @exports Quiz, buildHanziQuiz, buildTrueFalse, buildFillQuiz, buildToneQuiz, retone, buildSprintQuiz, MoleRound, buildMoleRounds, OrderRound, buildOrderRounds
 * @reuses arcade-logic (ArcadeWord, shuffle, buildChoices), contracts (Rng)
 * @standards rule 1 (quyết định trước, diễn sau), ALG-01 (Rng tiêm vào), CC-01
 * @change openspec/changes/add-arcade-seven
 */
import type { Rng } from "@classplay/contracts";
import { buildChoices, shuffle, type ArcadeWord } from "./arcade-logic";

/** Một câu trắc nghiệm: phần đề (`prompt` lớn + `hint` nhỏ), lựa chọn, vị trí đáp án, từ được hỏi. */
export interface Quiz { readonly word: ArcadeWord; readonly prompt: string; readonly hint: string; readonly options: readonly string[]; readonly answer: number; readonly zhOptions: boolean }

const OPTIONS = 4;

/** Từ không trùng theo khoá `key`. */
const uniqueBy = (words: readonly ArcadeWord[], key: (w: ArcadeWord) => string): ArcadeWord[] => {
  const seen = new Set<string>();
  return words.filter((w) => { const k = key(w); return k !== "" && !seen.has(k) && seen.add(k); });
};

/** Tìm chữ Hán: nghĩa → chọn chữ đúng (4 chữ khác nhau, nghĩa khác nhau). */
export function buildHanziQuiz(words: readonly ArcadeWord[], count: number, rng: Rng): Quiz[] {
  const pool = uniqueBy(uniqueBy(words, (w) => w.meaning), (w) => w.zh);
  if (pool.length < OPTIONS) return [];
  return shuffle(pool, rng).slice(0, count).map((word) => {
    const options = shuffle([word.zh, ...shuffle(pool.filter((w) => w.id !== word.id), rng).slice(0, OPTIONS - 1).map((w) => w.zh)], rng);
    return { word, prompt: word.meaning, hint: "", options, answer: options.indexOf(word.zh), zhOptions: true };
  });
}

/** Đúng hay Sai: chữ + một nghĩa (thật hoặc của từ khác); đáp án 0 = Đúng, 1 = Sai. */
export function buildTrueFalse(words: readonly ArcadeWord[], count: number, rng: Rng, labels: readonly [string, string]): Quiz[] {
  const pool = uniqueBy(words, (w) => w.meaning);
  if (pool.length < 2) return [];
  return shuffle(pool, rng).slice(0, count).map((word) => {
    const real = rng.next() < 0.5;
    const other = shuffle(pool.filter((w) => w.id !== word.id), rng).at(0);
    const shown = real || !other ? word.meaning : other.meaning;
    return { word, prompt: word.zh, hint: `= ${shown} ?`, options: labels, answer: real || !other ? 0 : 1, zhOptions: false };
  });
}

/** Điền chữ còn thiếu: từ 2–4 chữ, che một chữ; nhiễu = chữ của từ khác (khác chữ bị che). */
export function buildFillQuiz(words: readonly ArcadeWord[], count: number, rng: Rng): Quiz[] {
  const many = uniqueBy(words.filter((w) => { const n = Array.from(w.zh).length; return n >= 2 && n <= 4; }), (w) => w.zh);
  const chars = [...new Set(words.flatMap((w) => Array.from(w.zh)))];
  if (many.length === 0 || chars.length < OPTIONS) return [];
  return shuffle(many, rng).slice(0, count).map((word) => {
    const parts = Array.from(word.zh);
    const at = rng.int(parts.length);
    const missing = parts.at(at) ?? "";
    const prompt = parts.map((c, i) => (i === at ? "＿" : c)).join("");
    const options = shuffle([missing, ...shuffle(chars.filter((c) => c !== missing && !parts.includes(c)), rng).slice(0, OPTIONS - 1)], rng);
    return { word, prompt, hint: word.meaning, options, answer: options.indexOf(missing), zhOptions: true };
  });
}

const TONES: readonly (readonly string[])[] = [["ā", "á", "ǎ", "à", "a"], ["ē", "é", "ě", "è", "e"], ["ī", "í", "ǐ", "ì", "i"], ["ō", "ó", "ǒ", "ò", "o"], ["ū", "ú", "ǔ", "ù", "u"], ["ǖ", "ǘ", "ǚ", "ǜ", "ü"]];

/** Đổi dấu thanh của nguyên âm mang dấu thứ `nth` sang thanh `tone` (0–3); không có dấu → null. */
export function retone(pinyin: string, nth: number, tone: number): string | null {
  const chars = Array.from(pinyin);
  const marked = chars.flatMap((c, i) => (TONES.some((row) => row.slice(0, 4).includes(c)) ? [i] : []));
  const at = marked.at(nth);
  if (at === undefined) return null;
  const row = TONES.find((r) => r.includes(chars.at(at) ?? ""));
  const next = row?.at(tone);
  if (!row || next === undefined) return null;
  return chars.map((c, i) => (i === at ? next : c)).join("");
}

/** Bắt thanh điệu: chữ + nghĩa → chọn pinyin đúng trong 4 (3 bản đổi thanh một âm tiết). */
export function buildToneQuiz(words: readonly ArcadeWord[], count: number, rng: Rng): Quiz[] {
  const out: Quiz[] = [];
  for (const word of shuffle(uniqueBy(words, (w) => w.zh), rng)) {
    if (out.length >= count) break;
    const marks = Array.from(word.pinyin).filter((c) => TONES.some((r) => r.slice(0, 4).includes(c))).length;
    if (marks === 0) continue;
    const variants = new Set<string>();
    for (let k = 0; k < marks * 4 && variants.size < OPTIONS - 1; k += 1) {
      const v = retone(word.pinyin, rng.int(marks), rng.int(4));
      if (v && v !== word.pinyin) variants.add(v);
    }
    if (variants.size < OPTIONS - 1) continue;
    const options = shuffle([word.pinyin, ...variants], rng);
    out.push({ word, prompt: word.zh, hint: word.meaning, options, answer: options.indexOf(word.pinyin), zhOptions: false });
  }
  return out;
}

/** Thử thách 60 giây: trộn câu nghĩa (chữ → nghĩa) và câu chữ (nghĩa → chữ). */
export function buildSprintQuiz(words: readonly ArcadeWord[], count: number, rng: Rng): Quiz[] {
  const meaning = buildChoices(words, count, rng).map((c): Quiz => ({ word: c.word, prompt: c.word.zh, hint: c.word.pinyin, options: c.options, answer: c.answer, zhOptions: false }));
  const hanzi = buildHanziQuiz(words, count, rng);
  return shuffle([...meaning, ...hanzi], rng).slice(0, count);
}

/** Một lượt Đập chuột chũi: nghĩa đích, các chữ sẽ ló lên (đích lẫn trong nhiễu). */
export interface MoleRound { readonly word: ArcadeWord; readonly pops: readonly ArcadeWord[] }

/** `count` lượt; mỗi lượt `pops` lần ló (đích xuất hiện ít nhất 2 lần). */
export function buildMoleRounds(words: readonly ArcadeWord[], count: number, pops: number, rng: Rng): MoleRound[] {
  const pool = uniqueBy(uniqueBy(words, (w) => w.meaning), (w) => w.zh);
  if (pool.length < OPTIONS) return [];
  return shuffle(pool, rng).slice(0, count).map((word) => {
    const decoys = shuffle(pool.filter((w) => w.id !== word.id), rng).slice(0, OPTIONS);
    const seq = Array.from({ length: pops - 2 }, (_, i) => decoys.at(i % decoys.length) ?? word);
    return { word, pops: shuffle([word, word, ...seq], rng) };
  });
}

/** Một vòng Xếp chữ thành từ. */
export interface OrderRound { readonly word: ArcadeWord; readonly chars: readonly string[]; readonly chips: readonly string[] }

/** Từ 2–4 chữ khác nhau; chip = chữ đã xáo (không trùng thứ tự đúng). */
export function buildOrderRounds(words: readonly ArcadeWord[], count: number, rng: Rng): OrderRound[] {
  const out: OrderRound[] = [];
  for (const word of shuffle(uniqueBy(words, (w) => w.zh), rng)) {
    if (out.length >= count) break;
    const chars = Array.from(word.zh);
    if (chars.length < 2 || chars.length > 4 || new Set(chars).size < chars.length) continue;
    let chips = shuffle(chars, rng);
    if (chips.join("") === word.zh) chips = [...chips.slice(1), ...chips.slice(0, 1)];
    out.push({ word, chars, chips });
  }
  return out;
}
