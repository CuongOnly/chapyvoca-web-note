/**
 * @file 05-source/backend/server/src/modules/admin/admin-create-school/route.ts
 * @purpose POST /api/admin/schools — adminRoute(adminCreateSchoolContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/add-admin-console
 */
import { adminCreateSchoolContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `admin-create-school`. */
export const route = adminRoute(adminCreateSchoolContract, run);
