/**
 * @file 05-source/frontend/api-client/src/endpoints/auth/sign-in-google.api.ts
 * @purpose Bắt đầu đăng nhập Google: xin URL của Google từ Better Auth (POST /api/auth/sign-in/social) — trang gọi tự chuyển hướng; chỉ chấp nhận đường dẫn nội bộ và URL https của accounts.google.com
 * @exports safeInternalPath, signInWithGoogle
 * @reuses auth/auth-call
 * @standards SEC-12 (luồng OAuth do thư viện quản lý), SEC-20 (không mở URL lạ), ADR-0017
 * @change openspec/changes/add-google-account-linking
 */
import { err, ok, type ApiResult } from "../../http/result";
import { authCall } from "./auth-call";

/** Chỉ giữ đường dẫn nội bộ bắt đầu bằng một dấu `/` (chống open-redirect). */
export function safeInternalPath(path: string, fallback = "/ca-nhan"): string {
  return /^\/(?!\/)/u.test(path) ? path : fallback;
}

/** URL Google để chuyển tới; `back` = đường dẫn nội bộ quay về sau khi xong. */
export async function signInWithGoogle(back: string, failed: string): Promise<ApiResult<string>> {
  const origin = location.origin;
  const safeBack = safeInternalPath(back, "/ca-nhan");
  const safeFailed = safeInternalPath(failed, "/ca-nhan?loi=google");
  const r = await authCall("/sign-in/social", { provider: "google", callbackURL: origin + safeBack, errorCallbackURL: origin + safeFailed });
  if (!r.ok) return r;
  const url = typeof r.value["url"] === "string" ? r.value["url"] : "";
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname === "accounts.google.com" ? ok(url) : err({ status: 0, errorKey: "error.auth.required" });
  } catch {
    return err({ status: 0, errorKey: "error.auth.required" });
  }
}
