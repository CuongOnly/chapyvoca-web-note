/**
 * @file 05-source/backend/server/src/modules/classes/get-class-roster/service.ts
 * @purpose Use-case `get-class-roster`: đọc trong withRequest(trường, giáo viên) rồi định hình. Không SQL, không HTTP.
 * @exports run
 * @reuses core/db/with-request
 * @standards CC-04, CC-12, SEC-04
 * @change openspec/changes/sync-v1
 */
import type { getClassRosterContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

/** Danh sách lớp trên máy chủ. */
export async function run(input: RouteInput<typeof getClassRosterContract>, deps: AppDeps, user: AuthUser) {
  const rows = await withRequest(deps.pool, { schoolId: user.schoolId, userId: user.id }, (tx) => query(tx, input.params));
  return { students: rows.map((r) => ({ studentId: r.student_id, code: r.external_code, teamId: r.team_id, teamName: r.team_name })) };
}
