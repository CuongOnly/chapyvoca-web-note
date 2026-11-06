/**
 * @file 05-source/backend/server/src/modules/admin/admin-create-teacher/service.ts
 * @purpose Use-case `admin-create-teacher`: tạo tài khoản (Better Auth) → CSDL kiểm platform_admin + trường tồn tại + ghi nhật ký bằng ID; CSDL từ chối thì XOÁ tài khoản vừa tạo (bù trừ). Chưa cấu hình đăng nhập → 503
 * @exports run
 * @reuses core/auth/create-teacher, core/db/with-request
 * @standards CC-04, CC-12, SEC-02 (email không vào nhật ký), SEC-04, SEC-12
 * @change openspec/changes/add-admin-console
 */
import type { adminCreateTeacherContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { createTeacher, type CreatedTeacher } from "../../../core/auth/create-teacher";
import { withAdminRequest } from "../../../core/db/with-request";
import { HttpError } from "../../../core/http/http-error";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { query as readSchools } from "../get-admin-schools/db";
import { query } from "./db";

const UNAVAILABLE = 503;
const BAD_REQUEST = 400;

/** Tạo giáo viên (mật khẩu chỉ đi qua bộ nhớ). */
export async function run(input: RouteInput<typeof adminCreateTeacherContract>, deps: AppDeps, user: AuthUser): Promise<CreatedTeacher> {
  const authApi = deps.authApi;
  if (!authApi) throw new HttpError(UNAVAILABLE, "error.unavailable");
  // kiểm trước (CSDL xác nhận platform_admin + trường tồn tại) để hầu như không bao giờ phải xoá bù
  const schools = await withAdminRequest(deps.pool, user.id, (tx) => readSchools(tx));
  if (!schools.some((s) => s.school_id === input.body.schoolId)) throw new HttpError(BAD_REQUEST, "error.validation");
  const created = await createTeacher(authApi.auth, input.body, Date.now());
  try {
    await withAdminRequest(deps.pool, user.id, (tx) => query(tx, { schoolId: input.body.schoolId, userId: created.userId }));
  } catch (e) {
    const ctx = await authApi.auth.$context;
    await ctx.internalAdapter.deleteUser(created.userId); // không để tài khoản mồ côi khi CSDL từ chối
    throw e;
  }
  return created;
}
