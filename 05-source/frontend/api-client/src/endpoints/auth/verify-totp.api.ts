/**
 * @file 05-source/frontend/api-client/src/endpoints/auth/verify-totp.api.ts
 * @purpose Gửi mã TOTP 6 số (bước 2 đăng nhập hoặc xác nhận ghi danh)
 * @exports verifyTotp
 * @reuses endpoints/auth/auth-call
 * @standards SEC-12, spec accounts
 * @change openspec/changes/add-admin-console
 */
import type { ApiResult } from "../../http/result";
import { authCall } from "./auth-call";

/** Xác nhận mã TOTP. */
export async function verifyTotp(code: string): Promise<ApiResult<true>> {
  const r = await authCall("/two-factor/verify-totp", { code });
  return r.ok ? { ok: true, value: true } : r;
}
