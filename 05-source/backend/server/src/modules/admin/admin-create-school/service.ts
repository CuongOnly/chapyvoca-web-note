/**
 * @file 05-source/backend/server/src/modules/admin/admin-create-school/service.ts
 * @purpose Use-case `admin-create-school`: chạy db.ts trong withAdminRequest (CSDL kiểm platform_admin) rồi định hình phản hồi. Không SQL, không HTTP.
 * @exports run
 * @reuses core/db/with-request
 * @standards CC-04, CC-08, CC-12, SEC-04
 * @change openspec/changes/add-admin-console
 */
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withAdminRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import type { adminCreateSchoolContract } from "@classplay/schemas";
import { query } from "./db";

/** Chạy `admin-create-school`. */
export async function run(input: RouteInput<typeof adminCreateSchoolContract>, deps: AppDeps, user: AuthUser) {
  const out = await withAdminRequest(deps.pool, user.id, (tx) => query(tx, input.body));
  return ((schoolId) => ({ schoolId }))(out);
}
