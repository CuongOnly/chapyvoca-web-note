/**
 * @file 05-source/backend/server/src/core/excel/words-workbook.ts
 * @purpose Tệp .xlsx từ điển tiếng Trung: bố cục cột cố định (zh | pinyin | meaning | word_type | han_viet | notes), dòng tiêu đề đậm + cố định, ô bắt đầu như công thức được thêm ' (chống Excel injection), cột rộng vừa chữ; đọc lại bằng bộ đọc an toàn dùng chung
 * @exports WORD_COLUMNS, buildWordsWorkbook, readWordsWorkbook, WordSheetRow
 * @reuses exceljs, excel/read-sheet (readSheet, ReadProblem)
 * @standards SEC-25 (tệp xuất/nhập là dữ liệu), CC-05 (Result), ADR-0013 §4
 * @change openspec/changes/add-dictionary-excel
 */
import { ok, type Result, type WordRow } from "@classplay/schemas";
import ExcelJS from "exceljs";
import { readSheet, type ReadProblem } from "./read-sheet";

/** Tiêu đề cột (dòng 1) — nhập lại phải giữ đúng bố cục này. */
export const WORD_COLUMNS = ["zh", "pinyin", "meaning", "word_type", "han_viet", "notes"] as const;

/** Một dòng đọc được (số dòng Excel để báo lỗi). */
export interface WordSheetRow extends WordRow { readonly row: number }

const COLUMNS = [
  { header: "zh", key: "zh", width: 12 }, { header: "pinyin", key: "pinyin", width: 22 }, { header: "meaning", key: "meaning", width: 60 },
  { header: "word_type", key: "word_type", width: 16 }, { header: "han_viet", key: "han_viet", width: 22 }, { header: "notes", key: "notes", width: 24 },
];

/** Chữ an toàn cho ô: tiền tố ' nếu bắt đầu như công thức. */
function safeText(s: string): string {
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

/** Tạo tệp .xlsx từ các dòng. */
export async function buildWordsWorkbook(rows: readonly WordRow[]): Promise<Uint8Array<ArrayBuffer>> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "ChapyVoca";
  const ws = wb.addWorksheet("words", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = COLUMNS;
  for (const r of rows) ws.addRow([safeText(r.zh), safeText(r.pinyin), safeText(r.meaning), safeText(r.wordType), safeText(r.hanViet), ""]);
  ws.getRow(1).font = { bold: true };
  return Uint8Array.from(new Uint8Array(await wb.xlsx.writeBuffer()));
}

/** Đọc tệp tải lên theo bố cục từ điển. */
export async function readWordsWorkbook(bytes: Uint8Array): Promise<Result<WordSheetRow[], ReadProblem>> {
  const r = await readSheet(bytes, WORD_COLUMNS);
  if (!r.ok) return r;
  return ok(r.value.map(({ row, cells }) => {
    const [zh = "", pinyin = "", meaning = "", wordType = "", hanViet = ""] = cells;
    return { row, zh, pinyin, meaning, wordType, hanViet };
  }));
}
