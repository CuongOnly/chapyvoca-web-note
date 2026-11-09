/**
 * @file 05-source/backend/server/src/core/auth/social-guard.ts
 * @purpose Chặn phiên tạo qua Google cho tài khoản đặc quyền: plugin TOTP của Better Auth chỉ chặn đăng nhập email, nên giáo viên/quản trị đăng nhập Google sẽ BỎ QUA TOTP → chỉ vai trò learner được nhận phiên từ đường Google; tài khoản đặc quyền vẫn được liên kết Google nhưng phải đăng nhập mật khẩu + TOTP
 * @exports SOCIAL_PATHS, socialSessionAllowed, guardSessionCreate
 * @reuses -
 * @standards SEC-12 (không tự viết phiên — chỉ chặn bằng hook của thư viện), SEC-04, ADR-0017
 * @change openspec/changes/add-google-sign-in
 */

/** Đường dẫn Better Auth tạo phiên từ nhà cung cấp ngoài. */
export const SOCIAL_PATHS: readonly string[] = ["/callback/:id", "/sign-in/social", "/oauth2/callback/:providerId", "/link-social"];

/** Phiên tạo ở `path` cho người dùng vai trò `role` có được phép không (thuần). */
export function socialSessionAllowed(path: string | undefined, role: unknown): boolean {
  const social = path !== undefined && (SOCIAL_PATHS.includes(path) || path.startsWith("/callback"));
  return !social || role === "learner";
}

interface HookCtx { readonly path?: string; readonly context?: { readonly internalAdapter?: { findUserById(id: string): Promise<unknown> } } }

/** Hook session.create.before: false = huỷ tạo phiên (Better Auth chuyển về trang lỗi). */
export async function guardSessionCreate(session: { readonly userId: string }, ctx: HookCtx | null | undefined): Promise<boolean> {
  const path = ctx?.path;
  if (socialSessionAllowed(path, null)) return true; // không phải đường Google → để TOTP/luật cũ xử lý
  const user = await ctx?.context?.internalAdapter?.findUserById(session.userId);
  const role: unknown = typeof user === "object" && user !== null ? Reflect.get(user, "role") : null;
  return socialSessionAllowed(path, role);
}
