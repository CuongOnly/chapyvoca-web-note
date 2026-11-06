/**
 * @file 05-source/backend/server/src/core/auth/auth-response.ts
 * @purpose Lọc thân JSON của /api/auth/*: bỏ ĐỆ QUY token, ipAddress, userAgent và trường nội bộ (role, schoolId) — token chỉ sống trong cookie httpOnly
 * @exports HIDDEN_KEYS, sanitizeAuthBody
 * @reuses -
 * @standards SEC-01, SEC-02, spec accounts "Token never reaches page storage"
 * @change openspec/changes/server-auth
 */

/** Khoá không bao giờ gửi cho trình duyệt. */
export const HIDDEN_KEYS: ReadonlySet<string> = new Set(["token", "ipAddress", "userAgent", "role", "schoolId"]);
const MAX_DEPTH = 8;

/** Bản sao đã bỏ khoá ẩn ở mọi độ sâu. */
function strip(v: unknown, depth: number): unknown {
  if (depth > MAX_DEPTH || v === null || typeof v !== "object") return v;
  if (Array.isArray(v)) return v.map((x) => strip(x, depth + 1));
  return Object.fromEntries(Object.entries(v).filter(([k]) => !HIDDEN_KEYS.has(k)).map(([k, x]) => [k, strip(x, depth + 1)]));
}

/** Lọc thân phản hồi (không phải JSON thì giữ nguyên). */
export function sanitizeAuthBody(text: string, contentType: string | null): string {
  if (!contentType?.includes("application/json") || text === "") return text;
  return JSON.stringify(strip(JSON.parse(text), 0));
}
