/**
 * @file 05-source/backend/server/src/modules/classes/get-classes/route.ts
 * @purpose GET /api/classes — teacherRoute(getClassesContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { getClassesContract } from "@classplay/schemas";
import { teacherRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `get-classes`. */
export const route = teacherRoute(getClassesContract, run);
