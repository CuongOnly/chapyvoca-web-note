/**
 * @file 05-source/backend/server/src/core/auth/web-headers.ts
 * @purpose Đổi header Node (IncomingHttpHeaders) sang Headers chuẩn Web để gọi Better Auth
 * @exports toWebHeaders
 * @reuses -
 * @standards CC-01
 * @change openspec/changes/server-auth
 */

/** Header Node → Headers (giá trị mảng được nối từng dòng). */
export function toWebHeaders(h: Readonly<Record<string, string | readonly string[] | undefined>>): Headers {
  const out = new Headers();
  for (const [k, v] of Object.entries(h)) {
    if (typeof v === "string") out.set(k, v);
    else if (v) for (const x of v) out.append(k, x);
  }
  return out;
}
