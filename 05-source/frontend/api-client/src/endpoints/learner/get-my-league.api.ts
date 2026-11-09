/**
 * @file 05-source/frontend/api-client/src/endpoints/learner/get-my-league.api.ts
 * @purpose Gọi GET /api/learner/league qua request() chung (kiểm Zod hai chiều, lỗi → Result)
 * @exports getMyLeague
 * @reuses http/request, schemas (getMyLeagueContract)
 * @standards CC-05, ADR-0017
 * @change openspec/changes/add-learner-league
 */
import { getMyLeagueContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** GET /api/learner/league. */
export function getMyLeague(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getMyLeagueContract, input, options);
}
