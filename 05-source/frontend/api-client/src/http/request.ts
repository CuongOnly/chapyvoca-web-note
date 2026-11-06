/**
 * @file 05-source/frontend/api-client/src/http/request.ts
 * @purpose MỘT đường gọi fetch theo hợp đồng dùng chung: thay :param, query, JSON, cookie (credentials), hết giờ, AbortSignal; phản hồi kiểm bằng contract.response
 * @exports RequestInput, RequestOptions, request, buildUrl
 * @reuses @classplay/schemas (ApiContract), http/result
 * @standards SEC-01 (không lưu token — chỉ cookie httpOnly), TS-03 (phản hồi qua Zod), CC-05
 * @change openspec/changes/add-admin-console
 */
import type { ApiContract } from "@classplay/schemas";
import type { z } from "zod";
import { err, ok, type ApiResult } from "./result";

/** Dữ liệu vào của một lời gọi. */
export interface RequestInput {
  readonly params?: Readonly<Record<string, string>>;
  readonly query?: Readonly<Record<string, string>>;
  readonly body?: unknown;
}

/** Tuỳ chọn gọi. */
export interface RequestOptions {
  readonly baseUrl?: string;
  readonly signal?: AbortSignal;
  readonly timeoutMs?: number;
  readonly fetchImpl?: typeof fetch;
}

const TIMEOUT_MS = 15_000;
const PARAM = /:([A-Za-z]+)/g;

/** Đường dẫn đầy đủ: :param thay bằng giá trị đã mã hoá, thêm query. */
export function buildUrl(path: string, input: RequestInput, baseUrl = ""): string {
  const params = new Map(Object.entries(input.params ?? {}));
  const filled = path.replace(PARAM, (_m, name: string) => encodeURIComponent(params.get(name) ?? ""));
  const q = input.query ? new URLSearchParams(input.query).toString() : "";
  return baseUrl + filled + (q ? "?" + q : "");
}

/** Đọc khoá lỗi từ thân JSON (nếu có). */
async function errorKeyOf(res: Response): Promise<string> {
  try {
    const body: unknown = await res.json();
    return typeof body === "object" && body !== null && "errorKey" in body && typeof body.errorKey === "string" ? body.errorKey : "error.internal";
  } catch { return "error.internal"; }
}

/** Tham số fetch: cookie, hết giờ (+ tín hiệu huỷ của người gọi), JSON khi có thân. */
function initFor(method: string, input: RequestInput, o: RequestOptions): RequestInit {
  const signals = [AbortSignal.timeout(o.timeoutMs ?? TIMEOUT_MS), ...(o.signal ? [o.signal] : [])];
  const base: RequestInit = { method, credentials: "include", signal: AbortSignal.any(signals) };
  if (method === "GET") return base;
  return { ...base, headers: { "content-type": "application/json" }, body: JSON.stringify(input.body ?? {}) };
}

/** Gọi một hợp đồng và trả Result đã kiểm. */
export async function request<R extends z.ZodType>(c: ApiContract<z.ZodType, z.ZodType, z.ZodType, R>, input: RequestInput = {}, o: RequestOptions = {}): Promise<ApiResult<z.output<R>>> {
  try {
    const res = await (o.fetchImpl ?? fetch)(buildUrl(c.path, input, o.baseUrl), initFor(c.method, input, o));
    if (!res.ok) return err({ status: res.status, errorKey: await errorKeyOf(res) });
    const parsed = c.response.safeParse(await res.json());
    return parsed.success ? ok(parsed.data) : err({ status: res.status, errorKey: "error.internal" });
  } catch {
    return err({ status: 0, errorKey: "error.network" });
  }
}
