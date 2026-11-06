/**
 * @file 05-source/backend/server/src/core/auth/create-teacher.ts
 * @purpose Tạo tài khoản giáo viên / quản trị trường phía server (không tự đăng ký): kiểm Zod, user + mật khẩu Argon2id qua API nội bộ Better Auth, cấp mã ghi danh TOTP một lần
 * @exports NewTeacher, CreatedTeacher, createTeacher
 * @reuses zod, core/auth/better-auth, core/auth/enrollment
 * @standards SEC-12, SEC-15, SEC-24 (dữ liệu vào qua Zod), spec accounts
 * @change openspec/changes/server-auth
 */
import { z } from "zod";
import type { ChapyAuth } from "./better-auth";
import { issueEnrollmentCode } from "./enrollment";

const MIN_PASSWORD = 12;
const MAX_PASSWORD = 128;
const MAX_NAME = 120;
const MAX_EMAIL = 254;

const schema = z.object({
  name: z.string().trim().min(1).max(MAX_NAME),
  email: z.email().max(MAX_EMAIL).transform((e) => e.toLowerCase()),
  password: z.string().min(MIN_PASSWORD).max(MAX_PASSWORD),
  schoolId: z.uuid(),
  role: z.enum(["teacher", "school_admin"]).default("teacher"), // platform_admin chỉ tạo bằng quy trình riêng của console
}).strict();

/** Dữ liệu tạo tài khoản (mật khẩu chỉ đi qua bộ nhớ, không log). */
export type NewTeacher = z.input<typeof schema>;

/** Kết quả: id người dùng + mã ghi danh (chỉ hiện một lần cho quản trị). */
export interface CreatedTeacher { readonly userId: string; readonly enrollmentCode: string }

/** Tạo tài khoản và cấp mã ghi danh TOTP. */
export async function createTeacher(auth: ChapyAuth, input: NewTeacher, now: number): Promise<CreatedTeacher> {
  const t = schema.parse(input);
  const ctx = await auth.$context;
  const user = await ctx.internalAdapter.createUser({ name: t.name, email: t.email, emailVerified: true, schoolId: t.schoolId, role: t.role }, { method: "admin" });
  await ctx.internalAdapter.linkAccount({ userId: user.id, providerId: "credential", accountId: user.id, password: await ctx.password.hash(t.password) });
  return { userId: user.id, enrollmentCode: await issueEnrollmentCode(auth, user.id, now) };
}
