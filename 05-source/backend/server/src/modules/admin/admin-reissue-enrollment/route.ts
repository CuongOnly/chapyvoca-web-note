/**
 * @file 05-source/backend/server/src/modules/admin/admin-reissue-enrollment/route.ts
 * @purpose POST /api/admin/teachers/:userId/enrollment-code — adminRoute → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards SEC-01, SEC-04, TS-03
 * @change openspec/changes/add-admin-console
 */
import { adminReissueEnrollmentContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `admin-reissue-enrollment`. */
export const route = adminRoute(adminReissueEnrollmentContract, run);
