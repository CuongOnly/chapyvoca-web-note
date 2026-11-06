/**
 * @file 05-source/backend/server/src/modules/sessions/index.ts
 * @purpose Danh sách route của nhóm sessions (một dòng mỗi hành động)
 * @exports sessionsModule
 * @reuses core/app/register-modules
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/server-core
 */
import type { RouteDef } from "../../core/http/route-from-contract";
import { route as startSession } from "./start-session/route";
import { route as syncEvents } from "./sync-events/route";
import { route as awardPoints } from "./award-points/route";
import { route as undoEvent } from "./undo-event/route";

/** Route của nhóm sessions. */
export const sessionsModule: readonly RouteDef[] = [startSession, syncEvents, awardPoints, undoEvent];
