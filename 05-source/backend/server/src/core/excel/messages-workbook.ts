/**
 * @file 05-source/backend/server/src/core/excel/messages-workbook.ts
 * @purpose Xuất danh mục bản dịch ra .xlsx (ExcelJS, ADR-0013 §4): cột khoá · nguồn · tiếng Việt · tiếng Anh · ghi chú; mọi ô là chữ (không công thức), khoá/tiếng Việt khoá sửa
 * @exports MESSAGE_COLUMNS, ExportRow, buildMessagesWorkbook
 * @reuses exceljs
 * @standards SEC-25 (ô là dữ liệu), ADR-0013 §4
 * @change openspec/changes/add-translation-manager
 */
import ExcelJS from "exceljs";

/** Tiêu đề cột (dòng 1) — nhập lại phải giữ đúng bố cục này. */
export const MESSAGE_COLUMNS = ["key", "source", "vietnamese", "english", "notes"] as const;

/** Một dòng xuất. */
export interface ExportRow { readonly key: string; readonly source: string; readonly vi: string; readonly en: string }

const COLUMNS = [
  { header: "key", key: "key", width: 42 }, { header: "source", key: "source", width: 10 },
  { header: "vietnamese", key: "vietnamese", width: 60 }, { header: "english", key: "english", width: 60 }, { header: "notes", key: "notes", width: 24 },
];
const EDITABLE_FROM = 4; // cột tiếng Anh + ghi chú
const FIRST_DATA_ROW = 2;
const PROTECT = "chapyvoca"; // chỉ chống sửa nhầm khoá/tiếng Việt, không phải bảo mật

/** Chữ an toàn cho ô: tiền tố ' nếu bắt đầu như công thức (chống CSV/Excel injection khi người dịch mở tệp). */
function safeText(s: string): string {
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
}

/** Tạo tệp .xlsx. */
export async function buildMessagesWorkbook(rows: readonly ExportRow[]): Promise<Uint8Array<ArrayBuffer>> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "ChapyVoca";
  const ws = wb.addWorksheet("messages", { views: [{ state: "frozen", ySplit: 1 }] });
  ws.columns = COLUMNS;
  for (const r of rows) ws.addRow([safeText(r.key), r.source, safeText(r.vi), safeText(r.en), ""]);
  ws.getRow(1).font = { bold: true };
  for (let n = FIRST_DATA_ROW; n <= ws.rowCount; n += 1) {
    for (let col = EDITABLE_FROM; col <= COLUMNS.length; col += 1) { const cell = ws.getCell(n, col); cell.protection = { locked: false }; }
  }
  await ws.protect(PROTECT, { selectLockedCells: true, selectUnlockedCells: true, formatColumns: true });
  return Uint8Array.from(new Uint8Array(await wb.xlsx.writeBuffer()));
}
