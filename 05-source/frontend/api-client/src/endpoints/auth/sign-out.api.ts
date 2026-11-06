/**
 * @file 05-source/frontend/api-client/src/endpoints/auth/sign-out.api.ts
 * @purpose Đăng xuất (server thu hồi phiên, xoá cookie)
 * @exports signOut
 * @reuses endpoints/auth/auth-call
 * @standards SEC-12, spec accounts
 * @change openspec/changes/add-admin-console
 */
import type { ApiResult } from "../../http/result";
import { authCall } from "./auth-call";

/** Đăng xuất. */
export async function signOut(): Promise<ApiResult<true>> {
  const r = await authCall("/sign-out", {});
  return r.ok ? { ok: true, value: true } : r;
}
