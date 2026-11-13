/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/selection-model.ts
 * @purpose Giải nghĩa đoạn được tô đen (thuần, không DOM): chỉ dùng dữ liệu đã soạn + từ điển của hệ thống, KHÔNG dịch máy — tô trọn câu → pinyin + bản dịch của bài; tô một phần → pinyin cắt từ pinyin của bài (căn từng chữ) hoặc pinyin tự động có ghi rõ, các từ bị chạm tới (bảng từ của bài trước, rồi từ điển; không có → ghi "chưa có") + bản dịch cả câu để đối chiếu
 * @exports GlossLineData, SelectionPart, PartWord, GlossTools, glossPart, MAX_SELECT
 * @reuses @classplay/content/zh (segmentZh, ZhWord)
 * @standards rule 7 (chính xác nội dung: không đoán, ghi rõ nguồn), CC-01, ALG
 * @change openspec/changes/add-selection-gloss
 */
import { segmentZh, type ZhWord } from "@classplay/content/zh";

/** Dữ liệu đã soạn của một câu/đoạn có thể tô. */
export interface GlossLineData {
  readonly zh: string; readonly pinyin: string; readonly meaning: string;
  /** Bảng từ riêng của bài (đọc mỗi ngày) — ưu tiên hơn từ điển. */
  readonly glossary?: readonly { readonly word: string; readonly pinyin: string; readonly meaning: string }[];
}
/** Một từ bị chạm tới trong đoạn tô. */
export interface PartWord { readonly zh: string; readonly pinyin: string; readonly meaning: string | null; readonly wordType: string; readonly hanViet: string; readonly source: "glossary" | "dictionary" | "none" }
/** Kết quả cho phần được tô trong MỘT câu/đoạn. */
export interface SelectionPart {
  readonly text: string; readonly full: boolean;
  readonly pinyin: string; readonly pinyinSource: "authored" | "auto";
  readonly words: readonly PartWord[]; readonly meaning: string;
}

/** Số ký tự tô tối đa được giải nghĩa một lần. */
export const MAX_SELECT = 400;
const MAX_FULL_WORDS = 12; // câu dài tô trọn: chỉ hiện pinyin + bản dịch của bài
const HAN = /[㐀-䶿一-鿿豈-﫿]/u;

/** Pinyin của [start, end) từ căn chỉnh (null khi chưa căn được). */
function slicePinyin(align: readonly (string | null)[] | null, start: number, end: number): string | null {
  if (!align) return null;
  return align.slice(start, end).filter((s): s is string => Boolean(s)).join(" ");
}

/** Mục giải nghĩa của một từ (bảng từ của bài > từ điển > chưa có). */
function entryOf(word: string, ctxPinyin: string, line: GlossLineData, lex: ReadonlyMap<string, ZhWord>): PartWord {
  const g = line.glossary?.find((x) => x.word === word);
  if (g) return { zh: word, pinyin: ctxPinyin || g.pinyin, meaning: g.meaning, wordType: "", hanViet: "", source: "glossary" };
  const d = lex.get(word);
  if (d) return { zh: word, pinyin: ctxPinyin || d.pinyin, meaning: d.meaning, wordType: d.wordType, hanViet: d.hanViet, source: "dictionary" };
  return { zh: word, pinyin: ctxPinyin, meaning: null, wordType: "", hanViet: "", source: "none" };
}

/** Công cụ tra: từ điển, căn pinyin của câu (null = không căn được), pinyin tự động. */
export interface GlossTools { readonly lex: ReadonlyMap<string, ZhWord>; readonly align: readonly (string | null)[] | null; readonly auto: (s: string) => string }

/** Các từ (tách theo cả câu) chạm vào [start, end) — không cắt đôi từ. */
function wordsTouched(line: GlossLineData, start: number, end: number, { lex, align, auto }: GlossTools): PartWord[] {
  const has = (w: string): boolean => lex.has(w) || Boolean(line.glossary?.some((g) => g.word === w));
  const out: PartWord[] = [];
  let at = 0;
  for (const tok of segmentZh(line.zh, has)) {
    const from = at;
    at += tok.text.length;
    if (at <= start || from >= end || !HAN.test(tok.text)) continue;
    const ctx = slicePinyin(align, from, at) ?? auto(tok.text);
    if (!out.some((w) => w.zh === tok.text)) out.push(entryOf(tok.text, ctx, line, lex));
  }
  return out;
}

/** Giải nghĩa phần [start, end) của một câu/đoạn. `auto` = pinyin tự động (pinyin-pro) khi pinyin của bài không căn được. */
export function glossPart(line: GlossLineData, [start, end]: readonly [number, number], tools: GlossTools): SelectionPart {
  const { align, auto } = tools;
  const text = line.zh.slice(start, end);
  const han = (s: string): string => Array.from(s).filter((c) => HAN.test(c)).join("");
  const full = han(text).length > 0 && han(text) === han(line.zh);
  const authored = full ? line.pinyin : slicePinyin(align, start, end);
  return {
    text, full,
    pinyin: authored ?? auto(text), pinyinSource: authored ? "authored" : "auto",
    words: full && Array.from(han(text)).length > MAX_FULL_WORDS ? [] : wordsTouched(line, start, end, tools),
    meaning: line.meaning,
  };
}
