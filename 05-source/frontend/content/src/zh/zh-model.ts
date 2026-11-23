/**
 * @file 05-source/frontend/content/src/zh/zh-model.ts
 * @purpose Kiểu dữ liệu tiếng Trung dùng trong app (đối tượng có tên trường rõ ràng) + chuyển từ hàng mảng gọn của gói sang đối tượng
 * @exports ZhWord, ZhVocab, ZhVocabDetail, ZhPracticeExample, examplesByWord, ZhSentence, ZhGrammar, ZhReading, vocabFromIndex, sentencesFrom, grammarFrom
 * @reuses schemas (zh-pack: ZhVocabIndexPack, ZhSentencePack, ZhGrammarPack, ZhReadingPack, ZH_DETAIL_CHUNK)
 * @standards TS-02 (kiểu đọc-chỉ), CC-01, ADR-0015
 * @change openspec/changes/zh-content
 */
import { ZH_DETAIL_CHUNK, type ZhDeck, type ZhGrammarPack, type ZhLevel, type ZhReadingPack, type ZhSentencePack, type ZhVocabExamplesPack, type ZhVocabIndexPack } from "@classplay/schemas";

/** Một từ (trong danh sách). `part` = khúc chi tiết chứa ví dụ của từ. */
export interface ZhVocab {
  readonly id: number; readonly deck: ZhDeck; readonly level: ZhLevel; readonly part: number;
  readonly zh: string; readonly pinyin: string; readonly hanViet: string; readonly meaning: string; readonly wordType: string; readonly lesson: string;
}
/** Ví dụ + cách dùng của một từ (nạp khi mở thẻ). */
export interface ZhVocabDetail { readonly example: string; readonly usage: string }
/** Một câu ví dụ đã tách sẵn của một từ; `hit` = vị trí từ trong câu (−1 = không có nguyên dạng); `tag` = nhãn Ghép/Tách hoặc "". */
export interface ZhPracticeExample { readonly wordId: number; readonly zh: string; readonly pinyin: string; readonly vi: string; readonly hit: number; readonly tag: string }
/** Một mẫu câu giao tiếp. */
export interface ZhSentence { readonly id: number; readonly level: ZhLevel; readonly zh: string; readonly pinyin: string; readonly meaning: string; readonly topic: string }
/** Một điểm ngữ pháp. */
export interface ZhGrammar { readonly id: number; readonly level: ZhLevel; readonly title: string; readonly explanation: string; readonly examples: string }
/** Một mục từ điển tra từ. */
export interface ZhWord { readonly zh: string; readonly pinyin: string; readonly meaning: string; readonly wordType: string; readonly hanViet: string }

/** Một bài đọc. */
export type ZhReading = ZhReadingPack["items"][number];

/** Hàng chỉ mục → từ. Khúc chi tiết: cột 8 nếu có (gói đã áp bản sửa của quản trị — khúc gốc của dòng), không thì theo vị trí (cùng thứ tự với gói chi tiết). */
export function vocabFromIndex(p: ZhVocabIndexPack): ZhVocab[] {
  return p.rows.map((row, i) => {
    const [id, zh, pinyin, hanViet, meaning, wordType, lesson] = row;
    const part = row.length === 8 ? row[7] : Math.floor(i / ZH_DETAIL_CHUNK);
    return { id, deck: p.deck, level: p.level, part, zh, pinyin, hanViet, meaning, wordType, lesson };
  });
}

/** Hàng mẫu câu → đối tượng. */
export function sentencesFrom(p: ZhSentencePack): ZhSentence[] {
  return p.rows.map(([id, zh, pinyin, meaning, topic]) => ({ id, level: p.level, zh, pinyin, meaning, topic }));
}

/** Hàng ngữ pháp → đối tượng. */
export function grammarFrom(p: ZhGrammarPack): ZhGrammar[] {
  return p.rows.map(([id, title, explanation, examples]) => ({ id, level: p.level, title, explanation, examples }));
}

/** Gói ví dụ → Map id từ → các ví dụ (giữ thứ tự gốc); dựng một lần mỗi tệp. */
export function examplesByWord(p: ZhVocabExamplesPack): ReadonlyMap<number, readonly ZhPracticeExample[]> {
  const out = new Map<number, ZhPracticeExample[]>();
  for (const [wordId, zh, pinyin, vi, hit, tag] of p.rows) {
    const list = out.get(wordId);
    const e = { wordId, zh, pinyin, vi, hit, tag };
    if (list) list.push(e); else out.set(wordId, [e]);
  }
  return out;
}
