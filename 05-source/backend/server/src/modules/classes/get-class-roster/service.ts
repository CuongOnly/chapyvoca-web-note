/**
 * @file 05-source/backend/server/src/modules/classes/get-class-roster/service.ts
 * @purpose Use-case `get-class-roster`: chỉ giáo viên của lớp (lớp lạ / của người khác → 404), đọc trong withRequest rồi định hình. Không SQL, không HTTP.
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
import { HttpError } from "../../../core/http/http-error";
import { query as myClasses } from "../get-classes/db";
import { query } from "./db";

const NOT_FOUND = 404;

/** Danh sách lớp trên máy chủ. */
export async function run(input: RouteInput<typeof getClassRosterContract>, deps: AppDeps, user: AuthUser) {
  const rows = await withRequest(deps.pool, { schoolId: user.schoolId, userId: user.id }, async (tx) => {
    if (!(await myClasses(tx)).some((c) => c.class_id === input.params.classId)) throw new HttpError(NOT_FOUND, "error.notFound"); // lớp của người khác: không tiết lộ tồn tại
    return query(tx, input.params);
  });
  return { students: rows.map((r) => ({ studentId: r.student_id, code: r.external_code, teamId: r.team_id, teamName: r.team_name })) };
}
