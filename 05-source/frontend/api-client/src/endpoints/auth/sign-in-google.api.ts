/**
 * @file 05-source/frontend/api-client/src/endpoints/auth/sign-in-google.api.ts
 * @purpose Bắt đầu đăng nhập Google: xin URL của Google từ Better Auth (POST /api/auth/sign-in/social) — trang gọi tự chuyển hướng; chỉ chấp nhận URL https của accounts.google.com
 * @exports signInWithGoogle
 * @reuses auth/auth-call
 * @standards SEC-12 (luồng OAuth do thư viện quản lý), SEC-20 (không mở URL lạ), ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import { err, ok, type ApiResult } from "../../http/result";
import { authCall } from "./auth-call";

/** URL Google để chuyển tới; `back` = đường dẫn nội bộ quay về sau khi xong. */
export async function signInWithGoogle(back: string, failed: string): Promise<ApiResult<string>> {
  const origin = location.origin;
  const r = await authCall("/sign-in/social", { provider: "google", callbackURL: origin + back, errorCallbackURL: origin + failed });
  if (!r.ok) return r;
  const url = typeof r.value["url"] === "string" ? r.value["url"] : "";
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname === "accounts.google.com" ? ok(url) : err({ status: 0, errorKey: "error.auth.required" });
  } catch {
    return err({ status: 0, errorKey: "error.auth.required" });
  }
}
