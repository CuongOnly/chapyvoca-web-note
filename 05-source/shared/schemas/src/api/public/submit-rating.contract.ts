/**
 * @file 05-source/shared/schemas/src/api/public/submit-rating.contract.ts
 * @purpose Hợp đồng `submit-rating`: học viên (hoặc khách) gửi đánh giá 5 sao + lời nhắn tuỳ chọn, kèm nơi đánh giá (vd. "section:vocab", "gift") — add-launch-access
 * @exports submitRatingContract, RATING_CONTEXT
 * @reuses api/contract
 * @standards SEC-01, SEC-21 (giới hạn tần suất)
 * @change openspec/changes/add-launch-access
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** Nơi đánh giá: thẻ an toàn. */
export const RATING_CONTEXT = /^[a-z0-9:._-]{0,60}$/;
const COMMENT_MAX = 1000;
const STARS_MAX = 5;

/** POST /api/public/ratings. */
export const submitRatingContract = defineContract({
  action: "submit-rating", method: "POST", path: "/api/public/ratings", auth: "public", status: 200, rate: "reset",
  params: none, query: none,
  body: z.object({ stars: z.number().int().min(1).max(STARS_MAX), comment: z.string().max(COMMENT_MAX), context: z.string().regex(RATING_CONTEXT) }).strict(),
  response: z.object({ ok: z.literal(true) }).strict(),
});
