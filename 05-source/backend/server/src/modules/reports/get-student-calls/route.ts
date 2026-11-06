/**
 * @file 05-source/backend/server/src/modules/reports/get-student-calls/route.ts
 * @purpose GET /api/reports/student-calls — teacherRoute(getStudentCallsContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { getStudentCallsContract } from "@classplay/schemas";
import { teacherRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `get-student-calls`. */
export const route = teacherRoute(getStudentCallsContract, run);
