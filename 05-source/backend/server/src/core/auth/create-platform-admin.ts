/**
 * @file 05-source/backend/server/src/core/auth/create-platform-admin.ts
 * @purpose Tạo tài khoản platform_admin ĐẦU TIÊN (chỉ khi chưa có ai): kiểm Zod, user + mật khẩu Argon2id qua Better Auth, cấp mã ghi danh TOTP
 * @exports NewPlatformAdmin, createPlatformAdmin
 * @reuses zod, core/auth/better-auth, core/auth/enrollment
 * @standards SEC-12, SEC-15, SEC-24, ADR-0013 §1
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import type { ChapyAuth } from "./better-auth";
import type { CreatedTeacher } from "./create-teacher";
import { issueEnrollmentCode } from "./enrollment";

const MIN_PASSWORD = 12;
const MAX_PASSWORD = 128;
const MAX_NAME = 120;
const MAX_EMAIL = 254;

const schema = z.object({
  name: z.string().trim().min(1).max(MAX_NAME),
  email: z.email().max(MAX_EMAIL).transform((e) => e.toLowerCase()),
  password: z.string().min(MIN_PASSWORD).max(MAX_PASSWORD),
}).strict();

/** Dữ liệu tạo quản trị (mật khẩu chỉ đi qua bộ nhớ). */
export type NewPlatformAdmin = z.input<typeof schema>;

/** Tạo quản trị đầu tiên; ném nếu đã có platform_admin (đường này chỉ để khởi tạo). */
export async function createPlatformAdmin(auth: ChapyAuth, input: NewPlatformAdmin, now: number): Promise<CreatedTeacher> {
  const t = schema.parse(input);
  const ctx = await auth.$context;
  const existing = await ctx.adapter.count({ model: "user", where: [{ field: "role", value: "platform_admin" }] });
  if (existing > 0) throw new Error("a platform admin already exists — create more admins from the console");
  const user = await ctx.internalAdapter.createUser({ name: t.name, email: t.email, emailVerified: true, role: "platform_admin" }, { method: "admin" });
  await ctx.internalAdapter.linkAccount({ userId: user.id, providerId: "credential", accountId: user.id, password: await ctx.password.hash(t.password) });
  return { userId: user.id, enrollmentCode: await issueEnrollmentCode(auth, user.id, now) };
}
