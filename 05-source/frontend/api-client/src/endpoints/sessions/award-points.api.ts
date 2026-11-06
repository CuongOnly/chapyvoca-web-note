/**
 * @file 05-source/frontend/api-client/src/endpoints/sessions/award-points.api.ts
 * @purpose Gọi hành động `award-points` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports awardPoints
 * @reuses http/request, @classplay/schemas (awardPointsContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/sync-v1
 */
import { awardPointsContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `award-points`. */
export function awardPoints(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(awardPointsContract, input, options);
}
