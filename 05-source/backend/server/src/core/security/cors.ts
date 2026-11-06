/**
 * @file 05-source/backend/server/src/core/security/cors.ts
 * @purpose CORS chỉ cho các origin chính xác trong cấu hình, có credentials; không bao giờ '*'
 * @exports corsPlugin
 * @reuses @fastify/cors, fastify-plugin
 * @standards SEC-13
 * @change openspec/changes/server-core
 */
import cors from "@fastify/cors";
import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";

/** Đăng ký CORS theo danh sách origin. */
export const corsPlugin = fp(async (app: FastifyInstance, opts: { readonly origins: readonly string[] }) => {
  const allowed = new Set(opts.origins);
  await app.register(cors, {
    origin: (origin, cb) => { cb(null, origin === undefined || allowed.has(origin)); },
    credentials: true,
    methods: ["GET", "POST"],
  });
}, { name: "cors" });
