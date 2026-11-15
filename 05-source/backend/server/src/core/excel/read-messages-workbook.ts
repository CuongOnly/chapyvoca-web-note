/**
 * @file 05-source/backend/server/src/core/excel/read-messages-workbook.ts
 * @purpose Đọc tệp bản dịch .xlsx tải lên: bộ đọc an toàn dùng chung (giới hạn kích thước, zip bomb, công thức, ≤ 5000 dòng) theo bố cục cột bản dịch → [{row, key, en}] (dòng không có khoá bỏ qua)
 * @exports ImportRow, ReadProblem, IMPORT_LIMITS, readMessagesWorkbook
 * @reuses excel/read-sheet (readSheet), excel/messages-workbook (bố cục cột)
 * @standards SEC-25 (tệp tải lên là dữ liệu; giới hạn + fixture độc hại), CC-05 (Result), ADR-0013 §4
 * @change openspec/changes/add-translation-manager
 */
import { ok, type Result } from "@classplay/schemas";
import { MESSAGE_COLUMNS } from "./messages-workbook";
import { readSheet, type ReadProblem } from "./read-sheet";

export { IMPORT_LIMITS, type ReadProblem } from "./read-sheet";

/** Một dòng đọc được (số dòng Excel để báo lỗi). */
export interface ImportRow { readonly row: number; readonly key: string; readonly en: string }

const KEY_COL = 0;
const EN_COL = 3;

/** Đọc tệp tải lên. */
export async function readMessagesWorkbook(bytes: Uint8Array): Promise<Result<ImportRow[], ReadProblem>> {
  const r = await readSheet(bytes, MESSAGE_COLUMNS);
  if (!r.ok) return r;
  return ok(r.value.map((x) => ({ row: x.row, key: x.cells.at(KEY_COL) ?? "", en: x.cells.at(EN_COL) ?? "" })).filter((x) => x.key !== ""));
}
