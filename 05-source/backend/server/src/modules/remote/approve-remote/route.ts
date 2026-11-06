/**
 * @file 05-source/backend/server/src/modules/remote/approve-remote/route.ts
 * @purpose POST — publicRoute(approveRemoteContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards SEC-01, TS-03
 * @change openspec/changes/phone-remote
 */
import { approveRemoteContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `approve-remote`. */
export const route = publicRoute(approveRemoteContract, run);
