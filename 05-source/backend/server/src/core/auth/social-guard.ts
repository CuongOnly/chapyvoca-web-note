/**
 * @file 05-source/backend/server/src/core/auth/social-guard.ts
 * @purpose Chặn phiên tạo qua Google cho tài khoản đặc quyền: plugin TOTP của Better Auth chỉ chặn đăng nhập email, nên giáo viên/quản trị đăng nhập Google sẽ BỎ QUA TOTP → chỉ vai trò learner được nhận phiên từ đường Google; tài khoản đặc quyền cũng không được gắn tài khoản Google (account.create.before) — họ đăng nhập mật khẩu + TOTP
 * @exports SOCIAL_PATHS, socialSessionAllowed, guardSessionCreate, guardAccountCreate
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

/** Vai trò của người dùng (đọc qua adapter của thư viện; không có → null). */
async function roleOf(ctx: HookCtx | null | undefined, userId: string): Promise<unknown> {
  const user = await ctx?.context?.internalAdapter?.findUserById(userId);
  return typeof user === "object" && user !== null ? Reflect.get(user, "role") : null;
}

/** Hook account.create.before: chỉ học viên được có tài khoản nhà cung cấp ngoài (mật khẩu = "credential" luôn được). */
export async function guardAccountCreate(account: { readonly userId: string; readonly providerId: string }, ctx: HookCtx | null | undefined): Promise<boolean> {
  if (account.providerId === "credential") return true;
  return (await roleOf(ctx, account.userId)) === "learner";
}

/** Hook session.create.before: false = huỷ tạo phiên (Better Auth chuyển về trang lỗi). */
export async function guardSessionCreate(session: { readonly userId: string }, ctx: HookCtx | null | undefined): Promise<boolean> {
  const path = ctx?.path;
  if (socialSessionAllowed(path, null)) return true; // không phải đường Google (kể cả gọi nội bộ không có path: CLI tạo admin) → TOTP/luật cũ xử lý; test tích hợp khoá đúng path thật "/callback/:id"
  return socialSessionAllowed(path, await roleOf(ctx, session.userId));
}
