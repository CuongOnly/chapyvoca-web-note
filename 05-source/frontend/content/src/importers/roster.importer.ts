/**
 * @file 05-source/frontend/content/src/importers/roster.importer.ts
 * @purpose Bảng danh sách lớp → RosterRow[] qua rosterRowSchema: tiêu đề tiếng Việt có/không dấu, mã tự sinh khi file không có cột mã, lỗi theo dòng; không nhận cột S1
 * @exports ROSTER_ALIASES, importRoster
 * @reuses pipeline (toRecords), schemas (rosterRowSchema, parseWith)
 * @standards SEC-24, ADR-0004 (S2, không cột S1), TS-03
 * @change openspec/changes/content-import
 */
import { parseWith, rosterRowSchema, type RosterRow } from "@classplay/schemas";
import type { Table } from "../pipeline/limits";
import { toRecords, type FieldRecord } from "../pipeline/pipeline";
import type { ImportResult, RowError } from "../pipeline/result";

/** Bí danh tiêu đề (đã qua headerKey). */
export const ROSTER_ALIASES: ReadonlyMap<string, readonly string[]> = new Map([
  ["code", ["ma", "mahs", "mahocsinh", "stt", "sbd", "code"]],
  ["fullName", ["hoten", "hovaten", "hotenhocsinh", "ten", "fullname", "name"]],
  ["displayName", ["tengoi", "bietdanh", "displayname", "nickname"]],
  ["birthYear", ["namsinh", "birthyear"]],
  ["team", ["to", "nhom", "team", "group"]],
]);

const CODE_DIGITS = 3;

/** Một dòng → đối tượng ứng viên (chỉ các trường có giá trị). */
function candidate(r: FieldRecord, index: number): Record<string, unknown> {
  const out: Record<string, unknown> = { code: r.get("code") || `HS${String(index + 1).padStart(CODE_DIGITS, "0")}`, fullName: r.get("fullName") };
  if (r.get("displayName")) out["displayName"] = r.get("displayName");
  if (r.get("team")) out["team"] = r.get("team");
  const year = Number.parseInt(r.get("birthYear"), 10);
  if (Number.isFinite(year)) out["birthYear"] = year;
  return out;
}

/** Bảng danh sách → dòng hợp lệ + lỗi. */
export function importRoster(table: Table): ImportResult<RosterRow> {
  const { records, errors } = toRecords(table, ROSTER_ALIASES, ["fullName"]);
  const items: RosterRow[] = [];
  const rowErrors: RowError[] = [...errors];
  for (const [i, r] of records.entries()) {
    if (r.get("fullName") === "") { rowErrors.push({ row: r.row, column: "fullName", code: "required" }); continue; }
    const parsed = parseWith(rosterRowSchema, candidate(r, i));
    if (parsed.ok) items.push(parsed.value);
    else rowErrors.push({ row: r.row, column: parsed.error.issues.at(0)?.path.split(".").at(0) ?? "fullName", code: "invalid" });
  }
  return { items, errors: rowErrors, rows: records.length };
}
