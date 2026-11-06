/**
 * @file 05-source/backend/server/src/core/security/correlation-id.ts
 * @purpose Mã tương quan mỗi yêu cầu (UUID do server sinh, không tin header gửi lên), trả về qua header x-correlation-id, có trong log và thân lỗi
 * @exports genCorrelationId, correlationIdPlugin
 * @reuses node:crypto, fastify-plugin
 * @standards SEC-04, SEC-23
 * @change openspec/changes/server-core
 */
import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";

/** Sinh id cho Fastify (genReqId). */
export function genCorrelationId(): string {
  return randomUUID();
}

/** Gắn header x-correlation-id vào mọi phản hồi. */
export const correlationIdPlugin = fp((app: FastifyInstance, _opts: object, done: () => void) => {
  app.addHook("onSend", async (req, reply) => { reply.header("x-correlation-id", req.id); });
  done();
}, { name: "correlation-id" });
