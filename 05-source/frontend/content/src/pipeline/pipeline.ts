/**
 * @file 05-source/frontend/content/src/pipeline/pipeline.ts
 * @purpose MỘT bước dùng chung cho mọi importer: tiêu đề → trường (bí danh có/không dấu), ô → làm sạch, bỏ dòng trống, báo thiếu cột bắt buộc; bản ghi là Map (khoá lạ như "__proto__" không chạm prototype)
 * @exports FieldRecord, Records, toRecords
 * @reuses pipeline/sanitize, pipeline/limits, pipeline/result
 * @standards SEC-24, CC-12 (một pipeline cho mọi importer)
 * @change openspec/changes/content-import
 */
import type { Table } from "./limits";
import type { RowError } from "./result";
import { cleanCell, headerKey } from "./sanitize";

/** Một dòng dữ liệu: trường → giá trị đã làm sạch, kèm số dòng như Excel. */
export interface FieldRecord { readonly row: number; readonly get: (field: string) => string }

/** Bản ghi + lỗi cấp file. */
export interface Records { readonly records: readonly FieldRecord[]; readonly errors: readonly RowError[] }

/** Cột cho mỗi trường (cột đầu tiên khớp bí danh). */
function columnsOf(header: readonly string[], aliases: ReadonlyMap<string, readonly string[]>): ReadonlyMap<string, number> {
  const keys = header.map(headerKey);
  const out = new Map<string, number>();
  for (const [field, names] of aliases) {
    const i = keys.findIndex((k) => names.includes(k));
    if (i >= 0) out.set(field, i);
  }
  return out;
}

/** Bảng → bản ghi theo `aliases`; thiếu cột `required` → lỗi dòng 1 và không có bản ghi. */
export function toRecords(table: Table, aliases: ReadonlyMap<string, readonly string[]>, required: readonly string[]): Records {
  const cols = columnsOf(table.at(0) ?? [], aliases);
  const missing = required.filter((f) => !cols.has(f));
  if (missing.length > 0) return { records: [], errors: missing.map((column) => ({ row: 1, column, code: "missing_column" })) };
  const records: FieldRecord[] = [];
  for (const [i, raw] of table.slice(1).entries()) {
    const cells = raw.map(cleanCell);
    if (cells.every((c) => c === "")) continue;
    records.push({ row: i + 2, get: (field) => { const c = cols.get(field); return c === undefined ? "" : (cells.at(c) ?? ""); } });
  }
  return { records, errors: [] };
}
