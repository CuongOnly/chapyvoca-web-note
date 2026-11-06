/**
 * @file 05-source/frontend/api-client/src/http/error-map.ts
 * @purpose Lỗi API → khoá i18n hiển thị (ERROR-CODES.md); khoá lạ → error.internal
 * @exports toUserMessageKey
 * @reuses http/result
 * @standards SQL-08 (một chỗ ánh xạ), UX-06 (câu thân thiện)
 * @change openspec/changes/add-admin-console
 */
import type { ApiError } from "./result";

const KNOWN: ReadonlySet<string> = new Set(["error.notFound", "error.points.positiveOnly", "error.events.appendOnly", "error.validation",
  "error.input.tooLarge", "error.auth.required", "error.rateLimited", "error.forbiddenOrigin", "error.forbidden", "error.setting.invalid",
  "error.unavailable", "error.internal", "error.network"]);

/** Khoá i18n cho một lỗi. */
export function toUserMessageKey(e: ApiError): string {
  return KNOWN.has(e.errorKey) ? e.errorKey : "error.internal";
}
