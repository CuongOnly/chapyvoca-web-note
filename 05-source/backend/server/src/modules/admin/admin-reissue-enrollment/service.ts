/**
 * @file 05-source/backend/server/src/modules/admin/admin-reissue-enrollment/service.ts
 * @purpose Use-case `admin-reissue-enrollment`: ghi nhật ký (CSDL kiểm platform_admin) rồi cấp mã ghi danh mới; người dùng lạ → 404
 * @exports run
 * @reuses core/auth/enrollment, core/db/with-request
 * @standards CC-04, CC-12, SEC-04, SEC-12
 * @change openspec/changes/add-admin-console
 */
import type { adminReissueEnrollmentContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { issueEnrollmentCode } from "../../../core/auth/enrollment";
import { withAdminRequest } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

const NOT_FOUND = 404;
const UNAVAILABLE = 503;

/** Cấp lại mã ghi danh TOTP. */
export async function run(input: RouteInput<typeof adminReissueEnrollmentContract>, deps: AppDeps, user: AuthUser): Promise<{ enrollmentCode: string }> {
  const authApi = deps.authApi;
  if (!authApi) throw new HttpError(UNAVAILABLE, "error.unavailable");
  const ctx = await authApi.auth.$context;
  if (!(await ctx.internalAdapter.findUserById(input.params.userId))) throw new HttpError(NOT_FOUND, "error.notFound");
  return withAdminRequest(deps.pool, user.id, async (tx) => {
    await query(tx, { target: input.params.userId });
    return { enrollmentCode: await issueEnrollmentCode(authApi.auth, input.params.userId, Date.now()) };
  });
}
