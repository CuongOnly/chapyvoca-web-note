/**
 * @file 05-source/backend/server/src/core/http/http-error.ts
 * @purpose Lỗi dự kiến của service mang sẵn status + errorKey (vd. giá trị cài đặt sai → 400 error.setting.invalid); bộ xử lý lỗi duy nhất trả { errorKey, correlationId }
 * @exports HttpError
 * @reuses shared/schemas (ErrorKey)
 * @standards SQL-08, SEC-01, CC-05
 * @change openspec/changes/add-admin-console
 */
import type { ErrorKey } from "@classplay/schemas";

/** Lỗi HTTP có khoá ổn định. */
export class HttpError extends Error {
  /** Tạo lỗi với status và khoá. */
  constructor(readonly status: number, readonly errorKey: ErrorKey) {
    super(errorKey);
    this.name = "HttpError";
  }
}
