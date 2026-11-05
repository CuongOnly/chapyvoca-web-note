/**
 * @file 05-source/frontend/storage/src/ports/class-repo.ts
 * @purpose Cổng ClassRepo: lớp + học sinh + tổ (một bản ghi mỗi lớp), ghi luôn kiểm tra Zod ở biên
 * @exports ClassRepo
 * @reuses schemas (ClassRecord, ClassSummary, Result, ValidationError)
 * @standards CC-04, TS-03, SEC-12 (không bao giờ lưu thông tin đăng nhập)
 * @change openspec/changes/storage-local
 */
import type { ClassRecord, ClassSummary, Result, ValidationError } from "@classplay/schemas";

/** Kho lớp học. */
export interface ClassRepo {
  /** Tóm tắt mọi lớp, mới cập nhật nhất trước. */
  list(): Promise<readonly ClassSummary[]>;
  /** Bản sao của lớp `id` (undefined nếu không có). */
  get(id: string): Promise<ClassRecord | undefined>;
  /** Kiểm tra rồi ghi đè lớp; dữ liệu sai → lỗi, không ghi gì. */
  save(record: unknown): Promise<Result<ClassRecord, ValidationError>>;
  /** Xoá lớp (không lỗi nếu không có). */
  remove(id: string): Promise<void>;
}
