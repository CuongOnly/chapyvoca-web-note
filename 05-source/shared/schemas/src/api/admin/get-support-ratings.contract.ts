/**
 * @file 05-source/shared/schemas/src/api/admin/get-support-ratings.contract.ts
 * @purpose Hợp đồng `get-support-ratings`: số liệu đánh giá hỗ trợ (7 ngày / tất cả, số câu Chapy trả lời, số cuộc cần xem lại)
 * @exports getSupportRatingsContract
 * @reuses api/contract
 * @standards SEC-04, ADR-0006, ADR-0018
 * @change openspec/changes/add-support-rating
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/admin/support/ratings. */
export const getSupportRatingsContract = defineContract({
  action: "get-support-ratings", method: "GET", path: "/api/admin/support/ratings", auth: "admin", status: 200,
  params: none, query: none, body: none,
  response: z.object({ rated7d: z.number().int().min(0), helpful7d: z.number().int().min(0), ratedAll: z.number().int().min(0), helpfulAll: z.number().int().min(0), answers7d: z.number().int().min(0), needsReview: z.number().int().min(0) }).strict(),
});
