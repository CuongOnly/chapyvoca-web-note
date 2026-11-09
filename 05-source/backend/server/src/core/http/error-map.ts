/**
 * @file 05-source/backend/server/src/core/http/error-map.ts
 * @purpose SQLSTATE (42501, P0001, 23514, 22023…) → HTTP status + errorKey, ở MỘT chỗ (khớp 01-design/60-api-design/ERROR-CODES.md)
 * @exports MappedError, mapDbError
 * @reuses shared/schemas (ErrorKey)
 * @standards SEC-04 (42501 → 404: không tiết lộ tồn tại), SQL-08
 * @change openspec/changes/server-core
 */
import type { ErrorKey } from "@classplay/schemas";

/** Kết quả ánh xạ. */
export interface MappedError { readonly status: number; readonly errorKey: ErrorKey }

const BY_STATE: ReadonlyMap<string, MappedError> = new Map([
  ["42501", { status: 404, errorKey: "error.notFound" }],
  ["23514", { status: 422, errorKey: "error.validation" }],
  ["23503", { status: 422, errorKey: "error.validation" }],
  ["23502", { status: 422, errorKey: "error.validation" }],
  ["22P02", { status: 400, errorKey: "error.validation" }],
  ["22007", { status: 400, errorKey: "error.validation" }],
  ["22008", { status: 400, errorKey: "error.validation" }],
  ["22001", { status: 400, errorKey: "error.validation" }],
  ["22023", { status: 400, errorKey: "error.input.tooLarge" }],
  ["54000", { status: 429, errorKey: "error.rateLimited" }], // hết hạn mức trợ lý hôm nay
] as const);
const INTERNAL: MappedError = { status: 500, errorKey: "error.internal" };

/** Lấy SQLSTATE + thông điệp từ lỗi của pg (hoặc bất kỳ). */
function stateOf(e: unknown): { readonly code: string; readonly message: string } {
  if (typeof e !== "object" || e === null) return { code: "", message: "" };
  const code = "code" in e && typeof e.code === "string" ? e.code : "";
  const message = "message" in e && typeof e.message === "string" ? e.message : "";
  return { code, message };
}

/** Ánh xạ lỗi CSDL; P0001 phân biệt theo khoá thông điệp cố định của SQL. */
export function mapDbError(e: unknown): MappedError {
  const { code, message } = stateOf(e);
  if (code === "P0001") {
    if (message.startsWith("positive_only")) return { status: 422, errorKey: "error.points.positiveOnly" };
    if (message.startsWith("events are append-only")) return { status: 409, errorKey: "error.events.appendOnly" };
    return INTERNAL;
  }
  return BY_STATE.get(code) ?? INTERNAL;
}
