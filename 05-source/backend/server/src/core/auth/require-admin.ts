/**
 * @file 05-source/backend/server/src/core/auth/require-admin.ts
 * @purpose Pre-handler: chưa đăng nhập → 401; đã đăng nhập nhưng không phải platform_admin → 403 error.forbidden (CSDL còn kiểm lại lần nữa)
 * @exports requireAdmin
 * @reuses core/http/error-body
 * @standards SEC-04, ADR-0013 §1
 * @change openspec/changes/add-admin-console
 */
import type { FastifyReply, FastifyRequest } from "fastify";
import { errorBody } from "../http/error-body";

const UNAUTHORIZED = 401;
const FORBIDDEN = 403;

/** Chỉ cho platform_admin. */
export async function requireAdmin(req: FastifyRequest, reply: FastifyReply): Promise<void> {
  if (!req.user) { await reply.code(UNAUTHORIZED).send(errorBody("error.auth.required", req.id)); return; }
  if (req.user.role !== "platform_admin") await reply.code(FORBIDDEN).send(errorBody("error.forbidden", req.id));
}
