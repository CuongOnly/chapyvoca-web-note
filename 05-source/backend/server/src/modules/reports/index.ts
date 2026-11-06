/**
 * @file 05-source/backend/server/src/modules/reports/index.ts
 * @purpose Danh sách route của nhóm reports (một dòng mỗi hành động)
 * @exports reportsModule
 * @reuses core/app/register-modules
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/server-core
 */
import type { RouteDef } from "../../core/http/route-from-contract";
import { route as getTeamTotals } from "./get-team-totals/route";
import { route as getStudentCalls } from "./get-student-calls/route";
import { route as getSessionTimeline } from "./get-session-timeline/route";

/** Route của nhóm reports. */
export const reportsModule: readonly RouteDef[] = [getTeamTotals, getStudentCalls, getSessionTimeline];
