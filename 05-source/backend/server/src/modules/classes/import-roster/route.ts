/**
 * @file 05-source/backend/server/src/modules/classes/import-roster/route.ts
 * @purpose POST /api/classes/:classId/roster — teacherRoute(importRosterContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { importRosterContract } from "@classplay/schemas";
import { teacherRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `import-roster`. */
export const route = teacherRoute(importRosterContract, run);
