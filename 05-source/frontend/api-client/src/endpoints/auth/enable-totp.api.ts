/**
 * @file 05-source/frontend/api-client/src/endpoints/auth/enable-totp.api.ts
 * @purpose Ghi danh TOTP lần đầu: mật khẩu + mã ghi danh quản trị cấp → otpauth URI (hiện một lần để thêm vào ứng dụng xác thực)
 * @exports enableTotp
 * @reuses endpoints/auth/auth-call
 * @standards SEC-12, spec accounts "Teacher accounts require MFA"
 * @change openspec/changes/add-admin-console
 */
import type { ApiResult } from "../../http/result";
import { authCall } from "./auth-call";

/** Bật TOTP; trả otpauth URI. */
export async function enableTotp(password: string, enrollmentCode: string): Promise<ApiResult<string>> {
  const r = await authCall("/two-factor/enable", { password, enrollmentCode });
  if (!r.ok) return r;
  const uri = r.value["totpURI"];
  return typeof uri === "string" ? { ok: true, value: uri } : { ok: false, error: { status: 500, errorKey: "error.internal" } };
}
