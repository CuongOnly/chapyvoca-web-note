/**
 * @file 05-source/backend/server/src/core/http/error-body.ts
 * @purpose Thân phản hồi lỗi DUY NHẤT: { errorKey, correlationId } — không thông điệp nội bộ, không SQL
 * @exports ErrorBody, errorBody
 * @reuses shared/schemas (ErrorKey)
 * @standards SEC-01, SQL-08
 * @change openspec/changes/server-core
 */
import type { ErrorKey } from "@classplay/schemas";

/** Thân lỗi gửi cho trình duyệt. */
export interface ErrorBody { readonly errorKey: ErrorKey; readonly correlationId: string }

/** Tạo thân lỗi. */
export function errorBody(errorKey: ErrorKey, correlationId: string): ErrorBody {
  return { errorKey, correlationId };
}
