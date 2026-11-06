/**
 * @file 05-source/backend/server/src/modules/admin/reset-site-setting/route.ts
 * @purpose POST /api/admin/settings/:key/reset — adminRoute(resetSiteSettingContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/add-admin-console
 */
import { resetSiteSettingContract } from "@classplay/schemas";
import { adminRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `reset-site-setting`. */
export const route = adminRoute(resetSiteSettingContract, run);
