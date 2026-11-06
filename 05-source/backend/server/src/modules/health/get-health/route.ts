/**
 * @file 05-source/backend/server/src/modules/health/get-health/route.ts
 * @purpose GET /api/health — publicRoute(getHealthContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards SEC-01, TS-03, CC-12
 * @change openspec/changes/server-core
 */
import { getHealthContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `get-health`. */
export const route = publicRoute(getHealthContract, run);
