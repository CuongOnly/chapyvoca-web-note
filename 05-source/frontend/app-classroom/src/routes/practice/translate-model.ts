/**
 * @file 05-source/frontend/app-classroom/src/routes/practice/translate-model.ts
 * @purpose Logic Luyện dịch (thuần, không DOM): so từng chữ khi gõ (LCS trên chữ Hán, bỏ dấu câu), dựng thẻ ghép (cụm từ / từng chữ, xáo bằng Rng tiêm vào), hàng câu với lặp lại câu sai N lần (nhãn lần k/N), số thanh từ pinyin có dấu, chấm nói có/không chấm thanh
 * @exports TranslateItem, CharMark, CharDiff, diffChars, phraseTokens, TileLevel, TileSet, tileSet, RepeatTag, RunEntry, Run, startRun, answerRun, currentOf, toneOf, SpeechGrade, GradedMark, GradedSpeech, gradeSpeech
 * @reuses features/zh-arcade/arcade-logic (shuffle), @classplay/content/zh-speech (kiểu SpeechCheck)
 * @standards ALG (Fisher–Yates qua Rng, LCS), rule 1 (quyết định trước, hiển thị sau), CC (hàm ≤ 40 dòng), TS-02
 * @change openspec/changes/add-practice-translate
 */
import type { SpeechCheck } from "@classplay/content/zh-speech";
import type { Rng } from "@classplay/contracts";
import { shuffle } from "../../features/zh-arcade/arcade-logic";

/** Một câu để dịch (đề tiếng Việt → đáp án chữ Hán + pinyin). */
export interface TranslateItem { readonly id: number; readonly vi: string; readonly zh: string; readonly pinyin: string }

const HAN = /\p{Script=Han}/u;
const hanOf = (s: string): string[] => Array.from(s).filter((c) => HAN.test(c));

/** Một chữ của đáp án: người học gõ đúng chưa. */
export interface CharMark { readonly char: string; readonly ok: boolean }
/** Kết quả so khi gõ. */
export interface CharDiff { readonly marks: readonly CharMark[]; readonly extra: readonly string[]; readonly correct: number; readonly total: number; readonly ok: boolean }

/** Bảng LCS (độ dài chuỗi con chung dài nhất từ i, j). */
function lcsTable(a: readonly string[], b: readonly string[]): (i: number, j: number) => number {
  const t = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  const at = (i: number, j: number): number => t.at(i)?.at(j) ?? 0;
  for (let i = a.length - 1; i >= 0; i -= 1) {
    for (let j = b.length - 1; j >= 0; j -= 1) t.at(i)?.splice(j, 1, a.at(i) === b.at(j) ? at(i + 1, j + 1) + 1 : Math.max(at(i + 1, j), at(i, j + 1)));
  }
  return at;
}

/** So câu gõ với đáp án: chữ đáp án đúng/sai, chữ gõ thừa. */
export function diffChars(typed: string, target: string): CharDiff {
  const want = hanOf(target);
  const got = hanOf(typed);
  const at = lcsTable(want, got);
  const okAt = new Set<number>();
  const usedAt = new Set<number>();
  let i = 0;
  let j = 0;
  while (i < want.length && j < got.length) {
    if (want.at(i) === got.at(j)) { okAt.add(i); usedAt.add(j); i += 1; j += 1; } else if (at(i + 1, j) >= at(i, j + 1)) i += 1; else j += 1;
  }
  const marks = want.map((char, k) => ({ char, ok: okAt.has(k) }));
  const extra = got.filter((_, k) => !usedAt.has(k));
  return { marks, extra, correct: okAt.size, total: want.length, ok: okAt.size === want.length && extra.length === 0 };
}

const WORD_SPLIT = /[^\p{L}\p{M}]+/u;
const fold = (s: string): string => s.normalize("NFC").toLowerCase().replace(/['’-]/g, "");

/** Cụm từ theo cách người soạn cách chữ trong pinyin ("Wǒ měitiān liànxí" → 我 / 每天 / 练习): gom các chữ có âm tiết (đã căn từng chữ) cho tới khi khớp trọn một từ pinyin; lệch → null (dùng cách tách khác). */
export function phraseTokens(zh: string, pinyin: string, syllables: readonly (string | null)[]): string[] | null {
  const words = pinyin.split(WORD_SPLIT).map(fold).filter(Boolean);
  const chars = Array.from(zh.normalize("NFC"));
  const out: string[] = [];
  let cur = "";
  let sound = "";
  for (const [i, ch] of chars.entries()) {
    const syl = syllables.at(i);
    if (!HAN.test(ch)) continue;
    if (!syl) return null; // chữ Hán không căn được âm → không tin cách tách này
    cur += ch;
    sound += fold(syl);
    const want = words.at(out.length) ?? "";
    if (sound === want) { out.push(cur); cur = ""; sound = ""; } else if (!want.startsWith(sound)) return null;
  }
  return cur === "" && out.length === words.length ? out : null;
}

/** Độ khó thẻ ghép. */
export type TileLevel = "phrase" | "char";
/** Thẻ ghép: thứ tự đúng + thứ tự đã xáo. */
export interface TileSet { readonly answer: readonly string[]; readonly tiles: readonly string[] }

/** Thẻ ghép từ các token đã tách (bỏ dấu câu); "char" tách từng chữ; luôn khác thứ tự gốc khi có ≥ 2 thẻ. */
export function tileSet(text: string, tokens: readonly string[], level: TileLevel, rng: Rng): TileSet {
  const words = tokens.map((w) => hanOf(w).join("")).filter(Boolean);
  const answer = level === "char" || words.length === 0 ? hanOf(text) : words;
  let tiles = shuffle(answer, rng);
  if (answer.length > 1 && tiles.every((x, k) => x === answer.at(k))) tiles = [...answer.slice(1), ...answer.slice(0, 1)];
  return { answer, tiles };
}

/** Nhãn câu lặp lại: lần thứ `attempt` trên `of`. */
export interface RepeatTag { readonly attempt: number; readonly of: number }
/** Một lượt trong hàng. */
export interface RunEntry { readonly item: TranslateItem; readonly repeat: RepeatTag | null }
/** Phiên luyện dịch. */
export interface Run { readonly queue: readonly RunEntry[]; readonly repeats: number; readonly correct: number; readonly wrong: number }

/** Câu sai quay lại sau vài câu (không ngay lập tức). */
const GAP = 2;
const insertLater = (queue: readonly RunEntry[], e: RunEntry): RunEntry[] => [...queue.slice(0, GAP), e, ...queue.slice(GAP)];

/** Bắt đầu phiên với số lần lặp lại câu sai (1–3). */
export function startRun(items: readonly TranslateItem[], repeats: number): Run {
  return { queue: items.map((item) => ({ item, repeat: null })), repeats: Math.max(1, Math.trunc(repeats)), correct: 0, wrong: 0 };
}

/** Lượt hiện tại (null = xong phiên). */
export function currentOf(run: Run): RunEntry | null {
  return run.queue[0] ?? null;
}

/** Ghi kết quả lượt hiện tại: sai → lặp lại từ lần 1; đúng lần lặp chưa đủ → lần kế tiếp. */
export function answerRun(run: Run, ok: boolean): Run {
  const [head, ...rest] = run.queue;
  if (!head) return run;
  if (!ok) return { ...run, wrong: run.wrong + 1, queue: insertLater(rest, { item: head.item, repeat: { attempt: 1, of: run.repeats } }) };
  const next = head.repeat && head.repeat.attempt < head.repeat.of ? { item: head.item, repeat: { attempt: head.repeat.attempt + 1, of: head.repeat.of } } : null;
  return { ...run, correct: run.correct + 1, queue: next ? insertLater(rest, next) : rest };
}

const TONE_MARKS: readonly (readonly [string, number])[] = [["̄", 1], ["́", 2], ["̌", 3], ["̀", 4]];

/** Số thanh của một âm tiết pinyin có dấu (0 = thanh nhẹ). */
export function toneOf(syllable: string): number {
  const nfd = syllable.normalize("NFD");
  return TONE_MARKS.find(([mark]) => nfd.includes(mark))?.[1] ?? 0;
}

/** Màu chấm một chữ: xanh / cam (lệch thanh) / đỏ (sai/thiếu). */
export type SpeechGrade = "ok" | "tone" | "miss";
/** Một chữ đã chấm: thanh cần đọc, thanh đã đọc (null = không nghe thấy). */
export interface GradedMark { readonly char: string; readonly pinyin: string; readonly grade: SpeechGrade; readonly want: number; readonly got: number | null }
/** Kết quả chấm nói. */
export interface GradedSpeech { readonly marks: readonly GradedMark[]; readonly correct: number; readonly total: number; readonly heard: string }

/** Chấm theo công tắc "chấm cả thanh điệu": tắt → chỉ so âm (lệch thanh vẫn xanh). */
export function gradeSpeech(check: SpeechCheck, strictTone: boolean): GradedSpeech {
  const marks = check.marks.map((m): GradedMark => {
    const grade: SpeechGrade = m.status === "missing" ? "miss" : m.status === "tone" && strictTone ? "tone" : "ok";
    return { char: m.char, pinyin: m.pinyin, grade, want: toneOf(m.pinyin), got: m.heardPinyin ? toneOf(m.heardPinyin) : null };
  });
  return { marks, correct: marks.filter((m) => m.grade === "ok").length, total: marks.length, heard: check.heard };
}
