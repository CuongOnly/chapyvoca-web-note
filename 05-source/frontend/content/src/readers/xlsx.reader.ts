/**
 * @file 05-source/frontend/content/src/readers/xlsx.reader.ts
 * @purpose Đọc sheet đầu của file .xlsx bằng read-excel-file (MIT, chủ dự án chọn 2026-11-05) → bảng ô chữ; file hỏng → bad_xlsx, không bao giờ ném lỗi
 * @exports readXlsx
 * @reuses read-excel-file (universal), fflate (đọc mục lục zip để chặn zip bomb), pipeline/limits
 * @standards SEC-24 (giới hạn trước khi dùng), rule 5 (giá trị công thức là chữ, không thực thi)
 * @change openspec/changes/content-import
 */
import { err, type Result } from "@classplay/schemas";
import { unzipSync } from "fflate";
import { readSheet } from "read-excel-file/universal";
import { checkTable, LIMITS, type ReadError, type Table } from "../pipeline/limits";

/** Trần dung lượng sau giải nén (file 2 MB nén hợp lệ hiếm khi vượt 20 MB). */
const MAX_UNZIPPED = 20_000_000;

/** Một ô bất kỳ → chữ (ngày → yyyy-mm-dd, số → chuỗi số). */
function text(cell: unknown): string {
  if (cell === null || cell === undefined) return "";
  if (cell instanceof Date) return cell.toISOString().slice(0, 10);
  if (typeof cell === "string") return cell;
  if (typeof cell === "number" || typeof cell === "boolean") return String(cell);
  return "";
}

/** Tổng dung lượng sau giải nén (theo mục lục zip, không giải nén gì) — chặn zip bomb trước khi đọc. */
function unzippedBytes(bytes: Uint8Array): number {
  let total = 0;
  unzipSync(bytes, { filter: (file) => { total += file.originalSize; return false; } });
  return total;
}

/** .xlsx → bảng ô (sheet đầu, đã kiểm tra giới hạn trước và sau giải nén). */
export async function readXlsx(input: Blob | ArrayBuffer | Uint8Array, maxUnzipped = MAX_UNZIPPED): Promise<Result<Table, ReadError>> {
  const size = input instanceof Blob ? input.size : input.byteLength;
  if (size > LIMITS.maxBytes) return err("too_large");
  try {
    const bytes = input instanceof Blob ? new Uint8Array(await input.arrayBuffer()) : new Uint8Array(input);
    if (unzippedBytes(bytes) > maxUnzipped) return err("too_large");
    const rows = await readSheet(bytes.slice().buffer);
    return checkTable(rows.map((r) => r.map(text)).filter((r) => r.some((c) => c.trim() !== "")));
  } catch {
    return err("bad_xlsx");
  }
}
