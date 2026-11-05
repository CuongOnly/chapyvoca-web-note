/**
 * @file 05-source/frontend/storage/src/ports/event-repo.ts
 * @purpose Cổng EventRepo: nhật ký chỉ-thêm, idempotent theo (deviceId, seq); đọc theo phiên (thứ tự HLC) và lấy phần chưa đồng bộ
 * @exports EventKey, EventRepo
 * @reuses schemas (ClassEvent, Result, ValidationError)
 * @standards CC-04, TS-03, SEC-12, ALG-09 (thứ tự HLC)
 * @change openspec/changes/storage-local
 */
import type { ClassEvent, Result, ValidationError } from "@classplay/schemas";

/** Khoá duy nhất của một sự kiện. */
export interface EventKey { readonly deviceId: string; readonly seq: number }

/** Kho sự kiện. */
export interface EventRepo {
  /** Kiểm tra cả lô; một sự kiện sai → không ghi gì. Trả số sự kiện MỚI đã ghi (trùng thì bỏ qua). */
  append(events: readonly unknown[]): Promise<Result<number, ValidationError>>;
  /** Sự kiện của phiên theo thứ tự HLC. */
  listBySession(sessionId: string): Promise<readonly ClassEvent[]>;
  /** Tối đa `limit` sự kiện chưa đồng bộ, cũ nhất trước. */
  unsynced(limit: number): Promise<readonly ClassEvent[]>;
  /** Đánh dấu đã đồng bộ. */
  markSynced(keys: readonly EventKey[]): Promise<void>;
}
