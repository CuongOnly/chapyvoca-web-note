/**
 * @file 05-source/frontend/api-client/src/endpoints/public/submit-rating.api.ts
 * @purpose Gọi `submit-rating` (POST /api/public/ratings)
 * @exports submitRating
 * @reuses http/request
 * @standards ADR-0006
 * @change openspec/changes/add-launch-access
 */
import { submitRatingContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/public/ratings. */
export function submitRating(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(submitRatingContract, input, options);
}
