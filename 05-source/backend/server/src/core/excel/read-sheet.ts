/**
 * @file 05-source/backend/server/src/core/excel/read-sheet.ts
 * @purpose Đọc tệp .xlsx tải lên (trang đầu, hoặc từng trang qua openWorkbook + sheetRows) với giới hạn TRƯỚC khi phân tích (dùng chung cho mọi lần nhập Excel): ≤ 2 MB, số byte giải nén THẬT ≤ 20 MB và ≤ 200 mục (chống zip bomb, kể cả khai báo giả), ≤ 5000 dòng, dòng tiêu đề phải đúng bố cục cột; có công thức → từ chối cả tệp; ô bắt đầu bằng ' (chống công thức khi xuất) được bỏ dấu
 * @exports SheetRow, ReadProblem, IMPORT_LIMITS, readSheet, openWorkbook, sheetRows
 * @reuses exceljs, fflate (giải nén từng khúc để đếm, dừng sớm)
 * @standards SEC-25 (tệp tải lên là dữ liệu; giới hạn + fixture độc hại), CC-05 (Result), ADR-0013 §4
 * @change openspec/changes/add-dictionary-excel
 */
import { err, ok, type Result } from "@classplay/schemas";
import { Readable } from "node:stream";
import ExcelJS from "exceljs";
import { Unzip, UnzipInflate } from "fflate";

/** Một dòng đọc được: số dòng Excel (để báo lỗi) + chữ từng cột theo bố cục. */
export interface SheetRow { readonly row: number; readonly cells: readonly string[] }

/** Lý do từ chối cả tệp. */
export type ReadProblem = "too_large" | "not_xlsx" | "zip_bomb" | "formula" | "layout" | "too_many_rows";

const FIRST_DATA_ROW = 2;

/** Giới hạn nhập. */
export const IMPORT_LIMITS = { maxBytes: 2_000_000, maxUnzipped: 20_000_000, maxEntries: 200, maxRows: 5000 } as const;

/** Đo số byte giải nén THẬT (không tin kích thước tệp tự khai báo): giải nén từng khúc, dừng ngay khi vượt giới hạn. */
function unzippedSize(bytes: Uint8Array): Result<number, ReadProblem> {
  let total = 0;
  let entries = 0;
  const state: { problem: ReadProblem | null } = { problem: null }; // gán trong callback của fflate
  const uz = new Unzip((file) => {
    entries += 1;
    if (entries > IMPORT_LIMITS.maxEntries) { state.problem = "zip_bomb"; file.terminate(); return; }
    // eslint-disable-next-line no-param-reassign -- API streaming của fflate: gắn ondata lên đối tượng tệp nó trao
    file.ondata = (e, chunk) => {
      if (e) { state.problem = "not_xlsx"; return; }
      total += chunk.length;
      if (total > IMPORT_LIMITS.maxUnzipped) { state.problem = "zip_bomb"; file.terminate(); }
    };
    file.start();
  });
  uz.register(UnzipInflate);
  try { uz.push(bytes, true); } catch { return err("not_xlsx"); }
  if (state.problem !== null) return err(state.problem);
  return entries === 0 ? err("not_xlsx") : ok(total);
}

/** Chữ của một ô (rich text nối lại); công thức → null. */
function cellText(c: ExcelJS.Cell): string | null {
  if (c.type === ExcelJS.ValueType.Formula) return null;
  const v: unknown = c.value;
  if (v !== null && typeof v === "object" && ("formula" in v || "sharedFormula" in v)) return null;
  return c.text.trim().replace(/^'/, "");
}

/** Các dòng của một trang theo bố cục cột; dòng trống bỏ qua; công thức ở bất kỳ ô nào → lỗi. */
export function sheetRows(ws: ExcelJS.Worksheet, columns: readonly string[]): Result<SheetRow[], ReadProblem> {
  const header = columns.map((_, i) => ws.getRow(1).getCell(i + 1).text.trim().toLowerCase());
  if (header.join() !== columns.join()) return err("layout");
  if (ws.rowCount - 1 > IMPORT_LIMITS.maxRows) return err("too_many_rows");
  const out: SheetRow[] = [];
  for (const r of ws.getRows(FIRST_DATA_ROW, Math.max(0, ws.rowCount - 1)) ?? []) {
    const cells = columns.map((_, i) => cellText(r.getCell(i + 1)));
    if (cells.some((x) => x === null)) return err("formula"); // một ô công thức = từ chối cả tệp
    const text = cells.map((x) => x ?? "");
    if (text.some(Boolean)) out.push({ row: r.number, cells: text });
  }
  return ok(out);
}

/** Mở tệp tải lên với giới hạn trước khi phân tích (kích thước, zip bomb) — dùng khi cần đọc nhiều trang. */
export async function openWorkbook(bytes: Uint8Array, maxBytes: number = IMPORT_LIMITS.maxBytes): Promise<Result<ExcelJS.Workbook, ReadProblem>> {
  if (bytes.byteLength > maxBytes) return err("too_large");
  const size = unzippedSize(bytes);
  if (!size.ok) return size;
  const wb = new ExcelJS.Workbook();
  try { await wb.xlsx.read(Readable.from([Buffer.from(bytes)])); } catch { return err("not_xlsx"); }
  return ok(wb);
}

/** Đọc trang đầu của tệp tải lên theo bố cục cột (tên cột viết thường). */
export async function readSheet(bytes: Uint8Array, columns: readonly string[]): Promise<Result<SheetRow[], ReadProblem>> {
  const wb = await openWorkbook(bytes);
  if (!wb.ok) return wb;
  const ws = wb.value.worksheets[0];
  return ws ? sheetRows(ws, columns) : err("layout");
}
