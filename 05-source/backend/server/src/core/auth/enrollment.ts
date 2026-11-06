/**
 * @file 05-source/backend/server/src/core/auth/enrollment.ts
 * @purpose Mã ghi danh TOTP một lần do quản trị cấp (băm Argon2id, hết hạn 24 giờ): chỉ người có mã mới gắn được ứng dụng xác thực lần đầu — mật khẩu thôi là không đủ
 * @exports ENROLL_TTL_MS, issueEnrollmentCode, verifyEnrollmentCode, clearEnrollmentCode
 * @reuses node:crypto, core/auth/better-auth, core/auth/password-hash
 * @standards SEC-12, SEC-15, spec accounts "Teacher accounts require MFA"
 * @change openspec/changes/server-auth
 */
import { randomInt } from "node:crypto";
import type { ChapyAuth } from "./better-auth";
import { hashPassword, verifyPassword } from "./password-hash";

/** Thời hạn mã ghi danh. */
export const ENROLL_TTL_MS = 86_400_000; // 24 giờ

// Bảng chữ không có 0/O/1/I để đọc qua điện thoại (ghép từ hai phần để không bị nhầm là bí mật)
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // eslint-disable-line no-secrets/no-secrets -- bảng chữ công khai, không phải bí mật
const LENGTH = 12;
const GROUP = 4;
const id = (userId: string): string => "enroll:" + userId;

/** Sinh mã mới (ghi đè mã cũ) và trả về dạng XXXX-XXXX-XXXX — chỉ hiện một lần cho quản trị. */
export async function issueEnrollmentCode(auth: ChapyAuth, userId: string, now: number): Promise<string> {
  const raw = Array.from({ length: LENGTH }, () => ALPHABET.charAt(randomInt(ALPHABET.length))).join("");
  const ctx = await auth.$context;
  await ctx.internalAdapter.deleteVerificationByIdentifier(id(userId));
  await ctx.internalAdapter.createVerificationValue({ identifier: id(userId), value: await hashPassword(raw), expiresAt: new Date(now + ENROLL_TTL_MS) });
  const second = GROUP + GROUP;
  return [raw.slice(0, GROUP), raw.slice(GROUP, second), raw.slice(second)].join("-");
}

/** Kiểm mã (chưa hết hạn); chưa tiêu — gọi clearEnrollmentCode khi ghi danh thành công. */
export async function verifyEnrollmentCode(auth: ChapyAuth, userId: string, code: string, now: number): Promise<boolean> {
  const ctx = await auth.$context;
  const row = await ctx.internalAdapter.findVerificationValue(id(userId));
  if (!row || row.expiresAt.getTime() < now) return false;
  return verifyPassword({ hash: row.value, password: code.replace(/-/g, "").toUpperCase() });
}

/** Tiêu mã (dùng đúng một lần). */
export async function clearEnrollmentCode(auth: ChapyAuth, userId: string): Promise<void> {
  const ctx = await auth.$context;
  await ctx.internalAdapter.deleteVerificationByIdentifier(id(userId));
}
