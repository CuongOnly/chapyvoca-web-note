/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/arcade-logic.ts
 * @purpose Luật thuần của 4 trò chơi học từ (chuyển từ SyncLearn): câu hỏi trắc nghiệm 4 nghĩa (đua xe, bong bóng), cặp thẻ chữ Hán ↔ nghĩa (ghép thẻ), vòng xếp pinyin (âm tiết lấy từ dữ liệu thật: pinyin tách đủ số chữ, hoặc từ một-chữ trong bộ) — mọi ngẫu nhiên qua Rng truyền vào (quyết định trước, diễn sau)
 * @exports ArcadeWord, Choice, buildChoices, buildListenChoices, MatchCard, buildPairs, PinyinRound, buildPinyinRounds, shuffle, ARCADE_XP
 * @reuses contracts (Rng)
 * @standards rule 1 (quyết định trước), rule 6 (chỉ cộng), ALG (Fisher–Yates trên rng.int), ADR-0015
 * @change openspec/changes/zh-games
 */
import type { Rng } from "@classplay/contracts";

/** Từ dùng trong trò chơi. */
export interface ArcadeWord { readonly id: number; readonly zh: string; readonly pinyin: string; readonly meaning: string }

/** XP mỗi câu đúng / mỗi cặp (chỉ cộng). */
export const ARCADE_XP = 5;
const OPTIONS = 4;
const MIN_CHARS = 2;
const MAX_CHARS = 4;

/** Fisher–Yates trên bản sao (chỉ số không lệch). */
export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = rng.int(i + 1);
    const x = a.at(i);
    const y = a.at(j);
    if (x === undefined || y === undefined || i === j) continue;
    a.splice(i, 1, y);
    a.splice(j, 1, x);
  }
  return a;
}

/** Câu hỏi 4 lựa chọn: chữ Hán → nghĩa đúng ở vị trí `answer`. */
export interface Choice { readonly word: ArcadeWord; readonly options: readonly string[]; readonly answer: number }

/** Từ có nghĩa riêng biệt (không trùng nghĩa với từ khác) để đáp án không mơ hồ. */
function distinct(words: readonly ArcadeWord[]): ArcadeWord[] {
  const seen = new Set<string>();
  return words.filter((w) => w.meaning && !seen.has(w.meaning) && seen.add(w.meaning));
}

/** `count` câu hỏi; mỗi câu 3 nhiễu khác nghĩa. Ít hơn 4 từ → không có câu nào. */
export function buildChoices(words: readonly ArcadeWord[], count: number, rng: Rng): Choice[] {
  const pool = distinct(words);
  if (pool.length < OPTIONS) return [];
  return shuffle(pool, rng).slice(0, count).map((word) => {
    const wrong = shuffle(pool.filter((w) => w.id !== word.id), rng).slice(0, OPTIONS - 1).map((w) => w.meaning);
    const options = shuffle([word.meaning, ...wrong], rng);
    return { word, options, answer: options.indexOf(word.meaning) };
  });
}

/** Câu nghe: nghe từ → chọn chữ Hán đúng trong 4 (chữ Hán khác nhau; ít hơn 4 → không có câu). */
export function buildListenChoices(words: readonly ArcadeWord[], count: number, rng: Rng): Choice[] {
  const seen = new Set<string>();
  const pool = words.filter((w) => w.zh && !seen.has(w.zh) && seen.add(w.zh));
  if (pool.length < OPTIONS) return [];
  return shuffle(pool, rng).slice(0, count).map((word) => {
    const wrong = shuffle(pool.filter((w) => w.id !== word.id), rng).slice(0, OPTIONS - 1).map((w) => w.zh);
    const options = shuffle([word.zh, ...wrong], rng);
    return { word, options, answer: options.indexOf(word.zh) };
  });
}

/** Một thẻ của trò ghép (cặp = cùng `pair`). */
export interface MatchCard { readonly key: string; readonly pair: number; readonly face: "zh" | "meaning"; readonly text: string; readonly wordId: number }

/** `pairs` cặp thẻ đã xáo. */
export function buildPairs(words: readonly ArcadeWord[], pairs: number, rng: Rng): MatchCard[] {
  const chosen = shuffle(distinct(words), rng).slice(0, pairs);
  const cards = chosen.flatMap((w, i): MatchCard[] => [
    { key: `z${String(i)}`, pair: i, face: "zh", text: w.zh, wordId: w.id },
    { key: `m${String(i)}`, pair: i, face: "meaning", text: w.meaning, wordId: w.id },
  ]);
  return shuffle(cards, rng);
}

/** Một vòng xếp pinyin. */
export interface PinyinRound { readonly word: ArcadeWord; readonly syllables: readonly string[]; readonly chips: readonly string[] }

/** Âm tiết thật của một từ: pinyin tách theo khoảng trắng đúng số chữ, nếu không thì ghép từ các từ một-chữ trong bộ. */
function syllablesOf(w: ArcadeWord, single: ReadonlyMap<string, string>): string[] | null {
  const chars = Array.from(w.zh);
  if (chars.length < MIN_CHARS || chars.length > MAX_CHARS) return null;
  const parts = w.pinyin.trim().split(/\s+/);
  if (parts.length === chars.length) return parts;
  const mapped = chars.map((c) => single.get(c));
  return mapped.every((p): p is string => p !== undefined) ? mapped : null;
}

/** `count` vòng; chip = âm tiết đã xáo (không trùng thứ tự đúng khi có thể). */
export function buildPinyinRounds(words: readonly ArcadeWord[], count: number, rng: Rng): PinyinRound[] {
  const single = new Map(words.filter((w) => Array.from(w.zh).length === 1).map((w) => [w.zh, w.pinyin.trim()]));
  const rounds: PinyinRound[] = [];
  for (const word of shuffle(words, rng)) {
    if (rounds.length >= count) break;
    const syllables = syllablesOf(word, single);
    if (!syllables || new Set(syllables).size < syllables.length) continue;
    let chips = shuffle(syllables, rng);
    if (chips.join(" ") === syllables.join(" ")) chips = [...chips.slice(1), ...chips.slice(0, 1)];
    rounds.push({ word, syllables, chips });
  }
  return rounds;
}
