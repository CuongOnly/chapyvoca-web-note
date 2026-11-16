/**
 * @file 05-source/backend/server/src/core/security/csrf-origin-check.ts
 * @purpose Từ chối 403 mọi yêu cầu đổi trạng thái (POST/PUT/PATCH/DELETE) có Origin (hoặc Referer) không nằm trong danh sách — trừ đúng các đường dẫn máy-với-máy khai báo (webhook SePay: không cookie, kiểm khoá riêng)
 * @exports csrfOriginCheck
 * @reuses fastify-plugin, core/http/error-body
 * @standards SEC-13 (cookie auth cần chống CSRF)
 * @change openspec/changes/server-core
 */
import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { errorBody } from "../http/error-body";

const SAFE = new Set(["GET", "HEAD", "OPTIONS"]);
const FORBIDDEN = 403;

/** Origin của yêu cầu: header Origin, hoặc origin của Referer; null nếu không có. */
function originOf(origin: string | undefined, referer: string | undefined): string | null {
  if (origin) return origin;
  if (!referer) return null;
  try { return new URL(referer).origin; } catch { return null; }
}

/** Plugin kiểm Origin. */
export const csrfOriginCheck = fp((app: FastifyInstance, opts: { readonly origins: readonly string[]; readonly exempt?: readonly string[] }, done: () => void) => {
  const allowed = new Set(opts.origins);
  const exempt = new Set(opts.exempt ?? []);
  app.addHook("onRequest", async (req, reply) => {
    if (SAFE.has(req.method) || exempt.has(req.routeOptions.url ?? "")) return;
    const o = originOf(req.headers.origin, req.headers.referer);
    if (o === null || !allowed.has(o)) await reply.code(FORBIDDEN).send(errorBody("error.forbiddenOrigin", req.id));
  });
  done();
}, { name: "csrf-origin-check" });
