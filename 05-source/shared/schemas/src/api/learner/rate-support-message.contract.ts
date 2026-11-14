/**
 * @file 05-source/shared/schemas/src/api/learner/rate-support-message.contract.ts
 * @purpose Hợp đồng `rate-support-message`: học viên đánh giá một câu trả lời trong cuộc của mình (1 hữu ích, -1 chưa đúng, 0 bỏ)
 * @exports rateSupportMessageContract
 * @reuses api/contract
 * @standards SEC-04, SEC-07, ADR-0006, ADR-0018
 * @change openspec/changes/add-support-rating
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/learner/support/messages/:id/rate. */
export const rateSupportMessageContract = defineContract({
  action: "rate-support-message", method: "POST", path: "/api/learner/support/messages/:id/rate", auth: "learner", status: 200,
  params: z.object({ id: z.string().regex(/^[1-9][0-9]{0,15}$/) }).strict(), query: none,
  body: z.object({ rating: z.union([z.literal(1), z.literal(0), z.literal(-1)]) }).strict(),
  response: z.object({ ok: z.literal(true) }).strict(),
});
