/**
 * @file 05-source/backend/server/src/core/http/iso.ts
 * @purpose Thời điểm từ pg (Date hoặc chuỗi) → chuỗi ISO 8601 cho phản hồi JSON; null giữ null
 * @exports iso
 * @reuses -
 * @standards TS-03, CC-01
 * @change openspec/changes/server-core
 */

/** Đổi Date/chuỗi sang ISO; null/undefined → null. */
export function iso(v: Date | string | null | undefined): string | null {
  if (v === null || v === undefined) return null;
  return v instanceof Date ? v.toISOString() : new Date(v).toISOString();
}
