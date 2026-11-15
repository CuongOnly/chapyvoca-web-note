/**
 * @file 05-source/backend/server/src/modules/admin/export-words/service.ts
 * @purpose Use-case `export-words`: các dòng từ điển quản trị gửi lên (đã kiểm Zod ở route, chỉ admin) → tệp .xlsx tên có phạm vi + ngày; không đọc/ghi CSDL
 * @exports run
 * @reuses core/excel/words-workbook
 * @standards CC-04, CC-12, SEC-25, ADR-0013 §4
 * @change openspec/changes/add-dictionary-excel
 */
import { XLSX_TYPE, type exportWordsContract } from "@classplay/schemas";
import { buildWordsWorkbook } from "../../../core/excel/words-workbook";
import type { RouteInput } from "../../../core/http/route-from-contract";

const DATE_LEN = 10;

/** Tạo tệp xuất. */
export async function run(input: RouteInput<typeof exportWordsContract>) {
  const day = new Date().toISOString().slice(0, DATE_LEN);
  return { filename: `chapyvoca-words-${input.body.scope}-${day}.xlsx`, contentType: XLSX_TYPE, body: await buildWordsWorkbook(input.body.rows) };
}
