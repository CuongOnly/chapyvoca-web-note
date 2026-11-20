/**
 * @file 05-source/shared/schemas/src/api/admin/get-admin-feedback.contract.ts
 * @purpose Hợp đồng `get-admin-feedback`: trang quản trị "Đánh giá & quà" — đánh giá 5 sao mới nhất (sao, lời nhắn, nơi đánh giá, tên học viên nếu có) + thống kê sao, và các lượt tặng Chapy bó cỏ đã nhận + tổng tiền (add-launch-access)
 * @exports getAdminFeedbackContract
 * @reuses api/contract
 * @standards SEC-01, ADR-0019
 * @change openspec/changes/add-launch-access
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

const MAX_ROWS = 500;
const STARS = 5;

/** GET /api/admin/feedback. */
export const getAdminFeedbackContract = defineContract({
  action: "get-admin-feedback", method: "GET", path: "/api/admin/feedback", auth: "admin", status: 200,
  params: none, query: none, body: none,
  response: z.object({
    ratings: z.array(z.object({ stars: z.number().int().min(1).max(STARS), comment: z.string(), context: z.string(), createdAt: z.string(), learner: z.string().nullable() }).strict()).max(MAX_ROWS),
    stats: z.object({ count: z.number().int().min(0), average: z.number().min(0).max(STARS), byStars: z.array(z.number().int().min(0)).length(STARS) }).strict(),
    gifts: z.array(z.object({ code: z.string(), amountVnd: z.number().int().min(0), paidAt: z.string(), learner: z.string().nullable() }).strict()).max(MAX_ROWS),
    giftTotalVnd: z.number().int().min(0),
  }).strict(),
});
