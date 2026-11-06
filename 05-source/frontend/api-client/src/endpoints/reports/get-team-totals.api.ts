/**
 * @file 05-source/frontend/api-client/src/endpoints/reports/get-team-totals.api.ts
 * @purpose Gọi hành động `get-team-totals` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports getTeamTotals
 * @reuses http/request, @classplay/schemas (getTeamTotalsContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/sync-v1
 */
import { getTeamTotalsContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `get-team-totals`. */
export function getTeamTotals(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getTeamTotalsContract, input, options);
}
