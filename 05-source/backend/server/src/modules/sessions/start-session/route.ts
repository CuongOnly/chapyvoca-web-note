/**
 * @file 05-source/backend/server/src/modules/sessions/start-session/route.ts
 * @purpose POST /api/sessions — teacherRoute(startSessionContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { startSessionContract } from "@classplay/schemas";
import { teacherRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `start-session`. */
export const route = teacherRoute(startSessionContract, run);
