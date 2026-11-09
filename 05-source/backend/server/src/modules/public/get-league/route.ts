/**
 * @file 05-source/backend/server/src/modules/public/get-league/route.ts
 * @purpose Route `get-league` (công khai)
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards ADR-0006
 * @change openspec/changes/add-learner-league
 */
import { getLeagueContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route. */
export const route = publicRoute(getLeagueContract, run);
