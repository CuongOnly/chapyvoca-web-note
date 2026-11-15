// @purpose Khai báo kiểu cho zh-gaps-lib.mjs (test repo gọi buildGaps với dữ liệu giả).
/** Một hàng: [chữ Hán, pinyin, Hán Việt, loại từ, nghĩa, tần suất, chỉ số câu ví dụ]. */
export type GapRow = [string, string, string, string, string, number, number];
/** Đầu vào bộ dựng. */
export interface GapInput {
  readonly lexicon: readonly (readonly [string, string, string, string, string])[];
  readonly vocab: readonly { readonly zh: string; readonly hanViet: string }[];
  readonly sentences: readonly { readonly zh: string; readonly pinyin: string; readonly vi: string }[];
  readonly align: (zh: string, pinyin: string) => readonly (string | null)[] | null;
  readonly readingOf: (ch: string) => string;
}
export function buildGaps(input: GapInput): { rows: GapRow[]; examples: [string, string][] };
export function hanVietTable(vocab: GapInput["vocab"]): Map<string, string>;
