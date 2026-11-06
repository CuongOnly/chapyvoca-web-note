/**
 * @file 05-source/backend/server/src/core/auth/require-teacher.ts
 * @purpose Pre-handler: từ chối 401 khi không có phiên với vai trò teacher (platform_admin dùng console riêng) (thân lỗi chỉ errorKey + correlationId)
 * @exports requireTeacher
 * @reuses core/http/error-body
 * @standards SEC-04, SEC-01, CC-08
 * @change openspec/changes/server-core
 */
import type { FastifyReply, FastifyRequest } from "fastify";
import { errorBody } from "../http/error-body";

const UNAUTHORIZED = 401;

/** Chặn khi request.user rỗng. */
export async function requireTeacher(req: FastifyRequest, reply: FastifyReply): Promise<void> {
  if (req.user?.role === "teacher") return;
  await reply.code(UNAUTHORIZED).send(errorBody("error.auth.required", req.id));
}
