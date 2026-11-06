/**
 * @file 05-source/backend/server/src/modules/sessions/award-points/route.ts
 * @purpose POST /api/sessions/:sessionId/awards — teacherRoute(awardPointsContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { awardPointsContract } from "@classplay/schemas";
import { teacherRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `award-points`. */
export const route = teacherRoute(awardPointsContract, run);
