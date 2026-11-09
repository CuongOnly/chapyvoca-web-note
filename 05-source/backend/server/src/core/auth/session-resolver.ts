/**
 * @file 05-source/backend/server/src/core/auth/session-resolver.ts
 * @purpose AuthResolver từ phiên Better Auth: chỉ chấp nhận tài khoản ĐÃ bật TOTP, có trường hợp lệ và vai trò đã biết (MFA bắt buộc — spec accounts)
 * @exports sessionResolver
 * @reuses core/auth/better-auth, core/auth/web-headers
 * @standards SEC-04, SEC-12, spec accounts "Login without second factor is refused"
 * @change openspec/changes/server-auth
 */
import type { AuthResolver, AuthUser } from "./auth-plugin";
import type { ChapyAuth } from "./better-auth";
import { toWebHeaders } from "./web-headers";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const ROLES: ReadonlySet<string> = new Set(["teacher", "school_admin", "platform_admin"]);

/** Học viên → AuthUser (tên chỉ để điền sẵn đăng ký phụ). */
const learnerOf = (id: string, name: unknown): AuthUser => ({ id, schoolId: "", role: "learner", name: typeof name === "string" ? name : "" });

/** Người dùng của phiên → AuthUser, hoặc null khi chưa đủ điều kiện. */
function toAuthUser(u: { readonly id: string; readonly name?: unknown; readonly twoFactorEnabled?: boolean | null | undefined; readonly schoolId?: unknown; readonly role?: unknown }): AuthUser | null {
  if (u.role === "learner") return learnerOf(u.id, u.name); // học viên Google: không TOTP, không trường, chỉ route learner
  if (u.twoFactorEnabled !== true) return null; // chưa bật TOTP → chưa được dùng API
  const role = typeof u.role === "string" && ROLES.has(u.role) ? u.role : null;
  if (role === null) return null;
  const schoolId = typeof u.schoolId === "string" && UUID.test(u.schoolId) ? u.schoolId : "";
  if (schoolId === "" && role !== "platform_admin") return null; // giáo viên/quản trị trường phải có trường hợp lệ (đóng mặc định)
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- role đã kiểm thuộc ROLES
  return { id: u.id, schoolId, role: role as AuthUser["role"] };
}

/** Resolver đọc cookie phiên qua Better Auth. */
export function sessionResolver(auth: ChapyAuth): AuthResolver {
  return async (req) => {
    const s = await auth.api.getSession({ headers: toWebHeaders(req.headers) });
    return s ? toAuthUser(s.user) : null;
  };
}
