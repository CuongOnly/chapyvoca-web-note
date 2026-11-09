/**
 * @file 05-source/backend/server/src/modules/learner/get-my-league/route.ts
 * @purpose Route `get-my-league` (học viên)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-learner-league
 */
import { getMyLeagueContract } from "@classplay/schemas";
import { learnerRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = learnerRoute(getMyLeagueContract, run);
