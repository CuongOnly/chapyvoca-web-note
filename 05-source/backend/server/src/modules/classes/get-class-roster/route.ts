/**
 * @file 05-source/backend/server/src/modules/classes/get-class-roster/route.ts
 * @purpose GET /api/classes/:classId/roster — teacherRoute(getClassRosterContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards SEC-01, SEC-04, TS-03
 * @change openspec/changes/sync-v1
 */
import { getClassRosterContract } from "@classplay/schemas";
import { teacherRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `get-class-roster`. */
export const route = teacherRoute(getClassRosterContract, run);
