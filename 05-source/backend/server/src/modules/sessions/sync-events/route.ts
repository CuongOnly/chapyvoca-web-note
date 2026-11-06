/**
 * @file 05-source/backend/server/src/modules/sessions/sync-events/route.ts
 * @purpose POST /api/sessions/:sessionId/events — teacherRoute(syncEventsContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { syncEventsContract } from "@classplay/schemas";
import { teacherRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `sync-events`. */
export const route = teacherRoute(syncEventsContract, run);
