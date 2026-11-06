/**
 * @file 05-source/frontend/api-client/src/http/result.ts
 * @purpose Result<T, ApiError> cho mọi lời gọi API (lỗi dự kiến không ném) — dùng lại Result/ok/err của @classplay/schemas
 * @exports ApiError, ApiResult, ok, err
 * @reuses @classplay/schemas (Result, ok, err)
 * @standards CC-05, TS-02
 * @change openspec/changes/add-admin-console
 */
import { err, ok, type Result } from "@classplay/schemas";

/** Lỗi API: mã HTTP (0 = mạng) + khoá lỗi ổn định từ server. */
export interface ApiError { readonly status: number; readonly errorKey: string }

/** Kết quả một lời gọi API. */
export type ApiResult<T> = Result<T, ApiError>;

export { err, ok };
