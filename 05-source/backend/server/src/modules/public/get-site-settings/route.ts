/**
 * @file 05-source/backend/server/src/modules/public/get-site-settings/route.ts
 * @purpose GET /api/public/settings — publicRoute(getSiteSettingsContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/add-admin-console
 */
import { getSiteSettingsContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `get-site-settings`. */
export const route = publicRoute(getSiteSettingsContract, run);
