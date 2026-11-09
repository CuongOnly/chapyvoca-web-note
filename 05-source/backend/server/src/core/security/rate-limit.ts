/**
 * @file 05-source/backend/server/src/core/security/rate-limit.ts
 * @purpose Giới hạn tần suất: mặc định toàn cục + bộ preset theo nhóm route (login, reset, sync, default); vượt → 429 error.rateLimited
 * @exports RATE_LIMITS, rateLimitPlugin
 * @reuses @fastify/rate-limit, fastify-plugin, core/http/error-body
 * @standards ALG-14, SEC-21
 * @change openspec/changes/server-core
 */
import rateLimit from "@fastify/rate-limit";
import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import type { RateGroup } from "@classplay/schemas";
import { errorBody } from "../http/error-body";

/** Số yêu cầu tối đa mỗi phút theo nhóm (theo IP). */
export const RATE_LIMITS: Readonly<Record<RateGroup, { readonly max: number; readonly timeWindow: string }>> = {
  login: { max: 10, timeWindow: "1 minute" },
  reset: { max: 5, timeWindow: "1 minute" },
  sync: { max: 120, timeWindow: "1 minute" },
  board: { max: 30, timeWindow: "1 minute" },
  ai: { max: 12, timeWindow: "1 minute" }, // hỏi Chapy: gọi dịch vụ AI tính phí // bảng thi đua công khai (đọc tổng hợp; có đệm 30 s)
  default: { max: 300, timeWindow: "1 minute" },
};

const TOO_MANY = 429;

/** Đăng ký giới hạn mặc định; route chọn preset qua config.rateLimit. */
export const rateLimitPlugin = fp(async (app: FastifyInstance) => {
  await app.register(rateLimit, {
    ...RATE_LIMITS.default,
    errorResponseBuilder: (req) => ({ statusCode: TOO_MANY, ...errorBody("error.rateLimited", req.id) }),
  });
}, { name: "rate-limit" });
