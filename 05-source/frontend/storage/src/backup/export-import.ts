/**
 * @file 05-source/frontend/storage/src/backup/export-import.ts
 * @purpose Xuất/nhập một lớp dạng JSON có phiên bản (không cần mã hoá, ADR-0004); file nhập là DỮ LIỆU, luôn qua parseWith
 * @exports BACKUP_MAX_BYTES, ImportOptions, ImportError, exportClass, importClass
 * @reuses ports/class-repo, schemas (classBackupSchema, parseWith)
 * @standards SEC-24, rule 5 (file tải lên là dữ liệu), CC-05 (lỗi dự kiến trả Result)
 * @change openspec/changes/storage-local
 */
import { classBackupSchema, err, ok, parseWith, type ClassRecord, type Result, type ValidationError } from "@classplay/schemas";
import type { ClassRepo } from "../ports/class-repo";

/** File sao lưu lớn hơn mức này bị từ chối trước khi JSON.parse (100 học sinh ≈ 30 KB). UI phải kiểm tra File.size trước khi đọc file. */
export const BACKUP_MAX_BYTES = 1_000_000;

/** Xuất lớp `id` thành chuỗi JSON. */
export async function exportClass(repo: ClassRepo, id: string): Promise<Result<string, "not_found">> {
  const record = await repo.get(id);
  if (!record) return err("not_found");
  return ok(JSON.stringify({ format: "chapyvoca.class", version: 1, class: record }, null, 2));
}

/** Đọc JSON thô; sai cú pháp hoặc quá lớn → bad_json. */
function readJson(text: string): Result<unknown, "bad_json"> {
  if (text.length > BACKUP_MAX_BYTES || new TextEncoder().encode(text).length > BACKUP_MAX_BYTES) return err("bad_json");
  try { return ok(JSON.parse(text)); } catch { return err("bad_json"); }
}

/** Tuỳ chọn nhập: chỉ ghi đè lớp đã có khi giáo viên xác nhận. */
export interface ImportOptions { readonly overwrite?: boolean }

/** Lỗi nhập: file hỏng, sai lược đồ, hoặc trùng id lớp đã có (conflict). */
export type ImportError = "bad_json" | "conflict" | ValidationError;

/** Nhập file sao lưu vào `repo`. Trùng id mà không có overwrite → conflict. Mọi lỗi → kho không đổi. */
export async function importClass(repo: ClassRepo, text: string, opts: ImportOptions = {}): Promise<Result<ClassRecord, ImportError>> {
  const raw = readJson(text);
  if (!raw.ok) return raw;
  const parsed = parseWith(classBackupSchema, raw.value);
  if (!parsed.ok) return parsed;
  if (opts.overwrite !== true && (await repo.get(parsed.value.class.id))) return err("conflict");
  return repo.save(parsed.value.class);
}
