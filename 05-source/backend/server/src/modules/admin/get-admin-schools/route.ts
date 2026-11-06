/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-schools/route.ts
 * @purpose GET /api/admin/schools — adminRoute(getAdminSchoolsContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/add-admin-console
 */
import { getAdminSchoolsContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `get-admin-schools`. */
export const route = adminRoute(getAdminSchoolsContract, run);
