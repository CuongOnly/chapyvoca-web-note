/**
 * @file 05-source/backend/server/src/modules/classes/create-class/route.ts
 * @purpose POST /api/classes — teacherRoute(createClassContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { createClassContract } from "@classplay/schemas";
import { teacherRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `create-class`. */
export const route = teacherRoute(createClassContract, run);
