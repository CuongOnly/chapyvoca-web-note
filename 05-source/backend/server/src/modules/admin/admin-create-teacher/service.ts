/**
 * @file 05-source/backend/server/src/modules/admin/admin-create-teacher/service.ts
 * @purpose Use-case `admin-create-teacher`: ghi nhật ký (CSDL kiểm platform_admin TRƯỚC) rồi tạo tài khoản qua Better Auth + mã ghi danh; chưa cấu hình đăng nhập → 503
 * @exports run
 * @reuses core/auth/create-teacher, core/db/with-request
 * @standards CC-04, CC-12, SEC-04, SEC-12
 * @change openspec/changes/add-admin-console
 */
import type { adminCreateTeacherContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { createTeacher, type CreatedTeacher } from "../../../core/auth/create-teacher";
import { withAdminRequest } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query } from "./db";

const UNAVAILABLE = 503;

/** Tạo giáo viên (mật khẩu chỉ đi qua bộ nhớ). */
export async function run(input: RouteInput<typeof adminCreateTeacherContract>, deps: AppDeps, user: AuthUser): Promise<CreatedTeacher> {
  const authApi = deps.authApi;
  if (!authApi) throw new HttpError(UNAVAILABLE, "error.unavailable");
  return withAdminRequest(deps.pool, user.id, async (tx) => {
    await query(tx, { action: "teacher.create", target: input.body.email.toLowerCase() }); // ném 42501 nếu không phải admin → không tạo gì
    return createTeacher(authApi.auth, input.body, Date.now());
  });
}
