/**
 * @file 05-source/backend/server/src/core/auth/require-learner.ts
 * @purpose preHandler cho route học viên: chỉ phiên có vai trò learner (đăng nhập Google) đi qua; giáo viên/quản trị dùng route riêng của họ
 * @exports requireLearner
 * @reuses core/http/error-body
 * @standards SEC-04 (phân quyền ở server, đóng mặc định), ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import type { FastifyReply, FastifyRequest } from "fastify";
import { errorBody } from "../http/error-body";

const UNAUTHORIZED = 401;

/** Chặn khi chưa đăng nhập bằng tài khoản học viên. */
export async function requireLearner(req: FastifyRequest, reply: FastifyReply): Promise<void> {
  if (req.user?.role === "learner") return;
  await reply.code(UNAUTHORIZED).send(errorBody("error.auth.required", req.id));
}
