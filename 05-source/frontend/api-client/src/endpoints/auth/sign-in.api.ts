/**
 * @file 05-source/frontend/api-client/src/endpoints/auth/sign-in.api.ts
 * @purpose Đăng nhập email + mật khẩu; trả bước tiếp theo (nhập TOTP, ghi danh TOTP, hoặc xong)
 * @exports SignInStep, signIn
 * @reuses endpoints/auth/auth-call
 * @standards SEC-01, SEC-12, spec accounts
 * @change openspec/changes/add-admin-console
 */
import type { ApiResult } from "../../http/result";
import { authCall } from "./auth-call";

/** Bước tiếp theo sau mật khẩu. */
export type SignInStep = "totp" | "enrol" | "done";

/** Đăng nhập; totp = nhập mã 6 số; enrol = tài khoản chưa bật TOTP (cần mã ghi danh). */
export async function signIn(email: string, password: string): Promise<ApiResult<SignInStep>> {
  const r = await authCall("/sign-in/email", { email, password });
  if (!r.ok) return r;
  if (r.value["twoFactorRedirect"] === true) return { ok: true, value: "totp" };
  const user = r.value["user"];
  const enabled = typeof user === "object" && user !== null && "twoFactorEnabled" in user && user.twoFactorEnabled === true;
  return { ok: true, value: enabled ? "done" : "enrol" };
}
