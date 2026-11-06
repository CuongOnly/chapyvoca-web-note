/**
 * @file 05-source/backend/server/src/core/auth/password-hash.ts
 * @purpose Băm/kiểm mật khẩu bằng Argon2id (OWASP: m=19 MiB, t=2, p=1) qua thư viện @node-rs/argon2 — không tự viết thuật toán
 * @exports ARGON2_PARAMS, hashPassword, verifyPassword
 * @reuses @node-rs/argon2
 * @standards SEC-12, SEC-15 (không mã hoá tự chế), spec accounts "Password is hashed"
 * @change openspec/changes/server-auth
 */
import { hash, verify } from "@node-rs/argon2";

const ARGON2ID = 2; // Algorithm.Argon2id (const enum của @node-rs/argon2, không dùng trực tiếp được với verbatimModuleSyntax)

/** Tham số Argon2id (OWASP Password Storage Cheat Sheet). */
export const ARGON2_PARAMS = { algorithm: ARGON2ID, memoryCost: 19_456, timeCost: 2, parallelism: 1 } as const;

/** Băm mật khẩu → chuỗi PHC "$argon2id$…". */
export function hashPassword(password: string): Promise<string> {
  return hash(password, ARGON2_PARAMS);
}

/** Kiểm mật khẩu với chuỗi băm; chuỗi băm hỏng = false (không ném). */
export async function verifyPassword(input: { readonly hash: string; readonly password: string }): Promise<boolean> {
  try { return await verify(input.hash, input.password); } catch { return false; }
}
