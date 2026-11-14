/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-support-ratings.api.ts
 * @purpose Gọi GET /api/admin/support/ratings qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getSupportRatings
 * @reuses http/request, schemas (getSupportRatingsContract)
 * @standards CC-05, ADR-0018
 * @change openspec/changes/add-support-rating
 */
import { getSupportRatingsContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/admin/support/ratings. */
export function getSupportRatings(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getSupportRatingsContract, input, options);
}
