/**
 * @file 05-source/backend/server/src/modules/public/get-public-version/route.ts
 * @purpose GET /api/public/version — publicRoute(getPublicVersionContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract, shared contract
 * @standards SEC-01, SEC-04, TS-03, CC-12
 * @change openspec/changes/add-admin-console
 */
import { getPublicVersionContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `get-public-version`. */
export const route = publicRoute(getPublicVersionContract, run);
