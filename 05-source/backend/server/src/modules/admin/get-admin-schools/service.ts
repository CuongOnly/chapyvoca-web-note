/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-schools/service.ts
 * @purpose Use-case `get-admin-schools`: chạy db.ts trong withAdminRequest (CSDL kiểm platform_admin) rồi định hình phản hồi. Không SQL, không HTTP.
 * @exports run
 * @reuses core/db/with-request
 * @standards CC-04, CC-08, CC-12, SEC-04
 * @change openspec/changes/add-admin-console
 */
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import type { getAdminSchoolsContract } from "@classplay/schemas";
import { query } from "./db";

/** Chạy `get-admin-schools`. */
export async function run(_input: RouteInput<typeof getAdminSchoolsContract>, deps: AppDeps, user: AuthUser) {
  const out = await withAdminRequest(deps.pool, user.id, (tx) => query(tx));
  return ((rows) => ({ schools: rows.map((r) => ({ schoolId: r.school_id, name: r.name })) }))(out);
}
