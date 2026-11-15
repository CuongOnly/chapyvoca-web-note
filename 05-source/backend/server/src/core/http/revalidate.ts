/**
 * @file 05-source/backend/server/src/core/http/revalidate.ts
 * @purpose Phản hồi có phiên bản cho hợp đồng `revalidate`: ETag = sha256 của JSON, tính MỘT lần cho mỗi đối tượng đệm (WeakMap); If-None-Match trùng → 304 rỗng; Cache-Control: no-cache (luôn hỏi lại, không dùng bản cũ)
 * @exports sendRevalidated, Revalidated
 * @reuses node:crypto
 * @standards PERFORMANCE §3 (không tải lại dữ liệu không đổi), SEC-23 (giảm tải endpoint công khai)
 * @change openspec/changes/fix-gates-word-sync
 */
import { createHash } from "node:crypto";
import type { FastifyReply, FastifyRequest } from "fastify";

const NOT_MODIFIED = 304;
const memo = new WeakMap<object, { readonly json: string; readonly etag: string }>();

/** JSON + ETag của dữ liệu (nhớ theo đối tượng; dữ liệu đệm dùng lại → không băm lại). */
function tagged(key: object, serialize: () => unknown): { readonly json: string; readonly etag: string } {
  const hit = memo.get(key);
  if (hit) return hit;
  const json = JSON.stringify(serialize());
  const entry = { json, etag: '"' + createHash("sha256").update(json).digest("base64url") + '"' };
  memo.set(key, entry);
  return entry;
}

/** Dữ liệu cần gửi: trạng thái thành công, dữ liệu dịch vụ trả về, hàm kiểm + chuẩn hoá theo hợp đồng. */
export interface Revalidated { readonly status: number; readonly data: unknown; readonly serialize: () => unknown }

/** Gửi phản hồi có ETag; 304 khi trình duyệt đã có đúng bản này. */
export function sendRevalidated(req: FastifyRequest, reply: FastifyReply, { status, data, serialize }: Revalidated): FastifyReply {
  const { json, etag } = typeof data === "object" && data !== null ? tagged(data, serialize) : tagged({}, serialize);
  reply.header("etag", etag).header("cache-control", "no-cache");
  if (req.headers["if-none-match"] === etag) return reply.code(NOT_MODIFIED).send();
  return reply.code(status).header("content-type", "application/json; charset=utf-8").send(json);
}
