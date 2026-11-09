/**
 * @file 05-source/frontend/api-client/src/endpoints/public/get-league.api.ts
 * @purpose Gọi GET /api/public/league qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getLeague
 * @reuses http/request, schemas (getLeagueContract)
 * @standards CC-05, ADR-0017
 * @change openspec/changes/add-learner-league
 */
import { getLeagueContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/public/league. */
export function getLeague(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getLeagueContract, input, options);
}
