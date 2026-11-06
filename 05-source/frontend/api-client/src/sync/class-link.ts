/**
 * @file 05-source/frontend/api-client/src/sync/class-link.ts
 * @purpose Bảo đảm lớp cục bộ có bản trên máy chủ: tạo lớp (lần đầu), nhập danh sách theo đợt ≤ 80 khi có học sinh mới (upsert theo mã), đọc lại danh sách để có bảng ánh xạ id học sinh/tổ
 * @exports ROSTER_CHUNK, ensureClassLink
 * @reuses endpoints/classes (createClass, importRoster, getClassRoster), http/retry, storage (SyncRepo, ClassLink), schemas (ClassRecord)
 * @standards ALG-11 (thử lại), SQL-05 (upsert idempotent), openspec sync-v1
 * @change openspec/changes/sync-v1
 */
import type { ClassRecord } from "@classplay/schemas";
import type { ClassLink, SyncRepo } from "@classplay/storage";
import { createClass } from "../endpoints/classes/create-class.api";
import { getClassRoster } from "../endpoints/classes/get-class-roster.api";
import { importRoster } from "../endpoints/classes/import-roster.api";
import { ok, type ApiResult } from "../http/result";
import { withRetry } from "../http/retry";

/** Số dòng mỗi đợt nhập (trần của api.import_roster). */
export const ROSTER_CHUNK = 80;
const BIRTH_MIN = 2005;
const BIRTH_MAX = 2030;

/** Dòng danh sách gửi lên (tên tổ thay cho id tổ cục bộ). */
function rosterRows(c: ClassRecord): Record<string, unknown>[] {
  const teamName = new Map(c.teams.map((t) => [t.id, t.name]));
  return c.students.map((s) => ({
    code: s.code, fullName: s.fullName, displayName: s.displayName,
    ...(s.birthYear !== undefined && s.birthYear >= BIRTH_MIN && s.birthYear <= BIRTH_MAX ? { birthYear: s.birthYear } : {}),
    ...(s.teamId !== undefined && teamName.has(s.teamId) ? { team: teamName.get(s.teamId) } : {}),
  }));
}

/** Nhập toàn bộ danh sách theo đợt. */
async function pushRoster(serverClassId: string, c: ClassRecord): Promise<ApiResult<true>> {
  const rows = rosterRows(c);
  for (let i = 0; i < rows.length; i += ROSTER_CHUNK) {
    const r = await withRetry(() => importRoster({ params: { classId: serverClassId }, body: { rows: rows.slice(i, i + ROSTER_CHUNK) } }));
    if (!r.ok) return r;
  }
  return ok(true);
}

/** Bảng ánh xạ id cục bộ → máy chủ theo mã học sinh và tên tổ. */
async function mapIds(serverClassId: string, c: ClassRecord): Promise<ApiResult<Pick<ClassLink, "students" | "teams">>> {
  const r = await withRetry(() => getClassRoster({ params: { classId: serverClassId } }));
  if (!r.ok) return r;
  const byCode = new Map(r.value.students.map((s) => [s.code, s.studentId]));
  const byTeam = new Map(r.value.students.flatMap((s) => (s.teamName && s.teamId ? [[s.teamName, s.teamId] as const] : [])));
  const students = Object.fromEntries(c.students.flatMap((s) => { const id = byCode.get(s.code); return id ? [[s.id, id]] : []; }));
  const teams = Object.fromEntries(c.teams.flatMap((t) => { const id = byTeam.get(t.name); return id ? [[t.id, id]] : []; }));
  return ok({ students, teams });
}

/** Id lớp trên máy chủ: có sẵn trong liên kết, hoặc tạo (khoá client = id cục bộ) và lưu liên kết ngay. */
async function serverClassIdFor(c: ClassRecord, existing: ClassLink | undefined, sync: SyncRepo): Promise<ApiResult<string>> {
  if (existing) return ok(existing.serverClassId);
  const created = await withRetry(() => createClass({ body: { name: c.name, gradeBand: c.gradeBand, clientKey: c.id } })); // gửi lại không tạo lớp trùng
  if (!created.ok) return created;
  await sync.saveLink({ classId: c.id, serverClassId: created.value.classId, students: {}, teams: {}, sessions: {} }); // lỗi bước sau không làm tạo lại lớp
  return ok(created.value.classId);
}

/** Liên kết đã đủ mọi học sinh của lớp cục bộ (tạo / cập nhật khi cần). */
export async function ensureClassLink(c: ClassRecord, sync: SyncRepo): Promise<ApiResult<ClassLink>> {
  const existing = await sync.linkOf(c.id);
  if (existing && c.students.length > 0 && c.students.every((s) => s.id in existing.students)) return ok(existing);
  const id = await serverClassIdFor(c, existing, sync);
  if (!id.ok) return id;
  const serverClassId = id.value;
  const pushed = await pushRoster(serverClassId, c);
  if (!pushed.ok) return pushed;
  const maps = await mapIds(serverClassId, c);
  if (!maps.ok) return maps;
  const link: ClassLink = { classId: c.id, serverClassId, ...maps.value, sessions: existing?.sessions ?? {} };
  await sync.saveLink(link);
  return ok(link);
}
