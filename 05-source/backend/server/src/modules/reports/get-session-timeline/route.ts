/**
 * @file 05-source/backend/server/src/modules/reports/get-session-timeline/route.ts
 * @purpose GET /api/reports/sessions/:sessionId/timeline — teacherRoute(getSessionTimelineContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { getSessionTimelineContract } from "@classplay/schemas";
import { teacherRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `get-session-timeline`. */
export const route = teacherRoute(getSessionTimelineContract, run);
