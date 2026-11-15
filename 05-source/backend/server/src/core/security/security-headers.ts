/**
 * @file 05-source/backend/server/src/core/security/security-headers.ts
 * @purpose @fastify/helmet: CSP chặt (default-src 'self', object-src 'none', frame-ancestors 'none'), HSTS, no-referrer; Cache-Control: no-store cho mọi /api (trừ route revalidate đã đặt no-cache + ETag)
 * @exports securityHeadersPlugin
 * @reuses @fastify/helmet, fastify-plugin
 * @standards SEC-05, SEC-20
 * @change openspec/changes/server-core
 */
import helmet from "@fastify/helmet";
import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";

const HSTS_SECONDS = 31_536_000;

/** Đăng ký header bảo mật. */
export const securityHeadersPlugin = fp(async (app: FastifyInstance) => {
  await app.register(helmet, {
    contentSecurityPolicy: {
      useDefaults: false,
      directives: {
        defaultSrc: ["'self'"], scriptSrc: ["'self'"], styleSrc: ["'self'"], imgSrc: ["'self'"], connectSrc: ["'self'"],
        objectSrc: ["'none'"], frameAncestors: ["'none'"], baseUri: ["'none'"], formAction: ["'self'"],
      },
    },
    hsts: { maxAge: HSTS_SECONDS, includeSubDomains: true },
    referrerPolicy: { policy: "no-referrer" },
    crossOriginResourcePolicy: { policy: "same-origin" },
  });
  app.addHook("onSend", async (_req, reply) => { if (reply.getHeader("cache-control") !== "no-cache") reply.header("cache-control", "no-store"); }); // chỉ route revalidate (GET công khai) được giữ no-cache
}, { name: "security-headers" });
