/**
 * @file 05-source/backend/server/src/core/billing/webhook-key.ts
 * @purpose Cổng của webhook SePay: chưa cấu hình khoá → 503; IP ngoài danh sách SePay (khi có khai) → 403; header `Authorization: Apikey <khoá>` sai/thiếu → 401 (so sánh thời gian hằng trên băm sha256, không log giá trị); đúng → cho qua route
 * @exports webhookKeyGate, SEPAY_WEBHOOK_PATH, isSepayKey
 * @reuses node:crypto, core/http/error-body
 * @standards SEC-10 (bí mật không log), SEC-13 (route không cookie nên miễn kiểm Origin, thay bằng khoá), ADR-0019 §3
 * @change openspec/changes/add-paywall
 */
import { createHash, timingSafeEqual } from "node:crypto";
import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { errorBody } from "../http/error-body";

/** Đường dẫn webhook (khớp hợp đồng sepay-webhook). */
export const SEPAY_WEBHOOK_PATH = "/api/billing/sepay-webhook";

const UNAUTHORIZED = 401;
const UNAVAILABLE = 503;
const FORBIDDEN = 403;
const digest = (s: string): Buffer => createHash("sha256").update(s, "utf8").digest();

/** Header Authorization có đúng "Apikey <khoá>" không (thời gian hằng). */
export function isSepayKey(header: string | undefined, key: string): boolean {
  return timingSafeEqual(digest(header ?? ""), digest("Apikey " + key));
}

/** Plugin: chặn webhook SePay khi khoá sai hoặc thanh toán chưa bật. */
export const webhookKeyGate = fp((app: FastifyInstance, opts: { readonly billing: { readonly webhookKey: string; readonly allowedIps: readonly string[] } | null }, done: () => void) => {
  const key = opts.billing?.webhookKey ?? null;
  const ips = new Set(opts.billing?.allowedIps ?? []);
  app.addHook("onRequest", async (req, reply) => {
    if (req.routeOptions.url !== SEPAY_WEBHOOK_PATH) return; // theo route ĐÃ KHỚP (không theo req.url: ?query, /, hoa-thường không lách được)
    if (key === null) { await reply.code(UNAVAILABLE).send(errorBody("error.unavailable", req.id)); return; }
    if (ips.size > 0 && !ips.has(req.ip.replace(/^::ffff:/u, ""))) { await reply.code(FORBIDDEN).send(errorBody("error.forbidden", req.id)); return; } // ::ffff:a.b.c.d = IPv4
    if (!isSepayKey(req.headers.authorization, key)) await reply.code(UNAUTHORIZED).send(errorBody("error.auth.required", req.id));
  });
  done();
}, { name: "sepay-webhook-key" });
