/**
 * @file 05-source/frontend/api-client/src/endpoints/auth/auth-call.ts
 * @purpose Gọi một đường /api/auth/* của Better Auth (cookie httpOnly; thân JSON đã được server lọc token) → Result
 * @exports authCall
 * @reuses http/result
 * @standards SEC-01, spec accounts "Token never reaches page storage"
 * @change openspec/changes/add-admin-console
 */
import { err, ok, type ApiResult } from "../../http/result";

/** POST (hoặc GET khi body undefined) tới /api/auth<path>. */
export async function authCall(path: string, body?: object, baseUrl = ""): Promise<ApiResult<Readonly<Record<string, unknown>>>> {
  try {
    const res = await fetch(baseUrl + "/api/auth" + path, {
      method: body === undefined ? "GET" : "POST", credentials: "include",
      headers: body === undefined ? {} : { "content-type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const data: unknown = await res.json().catch(() => null);
    const obj: Record<string, unknown> = typeof data === "object" && data !== null ? Object.fromEntries(Object.entries(data)) : {};
    if (!res.ok) return err({ status: res.status, errorKey: typeof obj["errorKey"] === "string" ? obj["errorKey"] : "error.auth.required" });
    return ok(obj);
  } catch {
    return err({ status: 0, errorKey: "error.network" });
  }
}
