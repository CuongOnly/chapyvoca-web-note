/**
 * @file 05-source/backend/server/src/modules/sessions/undo-event/route.ts
 * @purpose POST /api/sessions/:sessionId/undo — teacherRoute(undoEventContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { undoEventContract } from "@classplay/schemas";
import { teacherRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `undo-event`. */
export const route = teacherRoute(undoEventContract, run);
