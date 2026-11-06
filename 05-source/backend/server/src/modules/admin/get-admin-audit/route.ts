/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-audit/route.ts
 * @purpose GET /api/admin/audit — adminRoute(getAdminAuditContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/add-admin-console
 */
import { getAdminAuditContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `get-admin-audit`. */
export const route = adminRoute(getAdminAuditContract, run);
