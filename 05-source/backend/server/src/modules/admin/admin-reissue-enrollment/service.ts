/**
 * @file 05-source/backend/server/src/modules/admin/admin-reissue-enrollment/service.ts
 * @purpose Use-case `admin-reissue-enrollment`: trong giao dịch quản trị (CSDL kiểm platform_admin + ghi nhật ký) — chỉ cho tài khoản teacher/school_admin (không cấp lại cho quản trị khác); người lạ → 404
 * @exports run
 * @reuses core/auth/enrollment, core/db/with-request
 * @standards CC-04, CC-12, SEC-04, SEC-12, ADR-0013 §1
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
const REISSUABLE: ReadonlySet<unknown> = new Set(["teacher", "school_admin"]);

/** Cấp lại mã ghi danh TOTP. */
export async function run(input: RouteInput<typeof adminReissueEnrollmentContract>, deps: AppDeps, user: AuthUser): Promise<{ enrollmentCode: string }> {
  const authApi = deps.authApi;
  if (!authApi) throw new HttpError(UNAVAILABLE, "error.unavailable");
  return withAdminRequest(deps.pool, user.id, async (tx) => {
    await query(tx, { target: input.params.userId }); // CSDL kiểm platform_admin trước mọi việc khác
    const ctx = await authApi.auth.$context;
    const target: unknown = await ctx.internalAdapter.findUserById(input.params.userId);
    const role = typeof target === "object" && target !== null && "role" in target ? target.role : null;
    if (!REISSUABLE.has(role)) throw new HttpError(NOT_FOUND, "error.notFound"); // rollback cả dòng nhật ký
    return { enrollmentCode: await issueEnrollmentCode(authApi.auth, input.params.userId, Date.now()) };
  });
}
