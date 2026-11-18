// @purpose Khai báo kiểu cho zh-workbook-lib.mjs (test repo gọi bộ gộp sổ Excel với dữ liệu giả).
/** Một câu ví dụ trong sổ. */
export interface WorkbookExample { zh: string; pinyin: string; vi: string }
export const MAX_WORD: number;
export function workbookExamples(cell: unknown, readings: (ch: string) => readonly string[]): WorkbookExample[];
export function segmentWords(run: string, words: ReadonlySet<string>): [number, number][];
export function spacedPinyin(zh: string, authored: string, readings: (ch: string) => readonly string[], words: ReadonlySet<string>): string | null;
export function mergeWorkbook(
  sheetRows: readonly (readonly unknown[])[],
  indexes: readonly { deck: string; rows: readonly (readonly unknown[])[] }[],
  details: readonly { file: string; deck: string; rows: readonly (readonly unknown[])[] }[],
  readings: (ch: string) => readonly string[],
  words: ReadonlySet<string>,
): { changed: { file: string; rows: unknown[][] }[]; stats: { added: number; duplicate: number; unaligned: number; tooLong: number; unknownWords: number } };
