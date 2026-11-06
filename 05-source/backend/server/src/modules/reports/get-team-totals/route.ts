/**
 * @file 05-source/backend/server/src/modules/reports/get-team-totals/route.ts
 * @purpose GET /api/reports/team-totals — teacherRoute(getTeamTotalsContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { getTeamTotalsContract } from "@classplay/schemas";
import { teacherRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `get-team-totals`. */
export const route = teacherRoute(getTeamTotalsContract, run);
