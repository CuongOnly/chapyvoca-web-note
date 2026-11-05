/**
 * @file 05-source/frontend/content/src/pipeline/limits.ts
 * @purpose Giới hạn nhập file (kiểm tra TRƯỚC khi dựng object): dung lượng, số dòng, số cột, độ dài ô; kiểu bảng và lỗi đọc dùng chung
 * @exports LIMITS, Table, ReadError, checkTable
 * @reuses schemas (Result)
 * @standards SEC-24 (giới hạn đầu vào), rule 5 (file là dữ liệu)
 * @change openspec/changes/content-import
 */
import { err, ok, type Result } from "@classplay/schemas";

/** Giới hạn của một lần nhập. */
export const LIMITS = { maxBytes: 2_000_000, maxRows: 2000, maxCols: 30, maxCell: 2000 } as const;

/** Bảng ô chữ (dòng đầu là tiêu đề). */
export type Table = readonly (readonly string[])[];

/** Lỗi đọc cả file. */
export type ReadError = "too_large" | "too_many_rows" | "too_many_columns" | "cell_too_long" | "bad_csv" | "bad_xlsx" | "empty";

/** Bảng vượt giới hạn → lỗi; bảng rỗng → empty. */
export function checkTable(table: Table): Result<Table, ReadError> {
  if (table.length === 0) return err("empty");
  if (table.length - 1 > LIMITS.maxRows) return err("too_many_rows");
  if (table.some((r) => r.length > LIMITS.maxCols)) return err("too_many_columns");
  if (table.some((r) => r.some((c) => c.length > LIMITS.maxCell))) return err("cell_too_long");
  return ok(table);
}
