/**
 * @file 05-source/backend/server/src/modules/remote/send-remote/route.ts
 * @purpose POST — publicRoute(sendRemoteContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards SEC-01, TS-03
 * @change openspec/changes/phone-remote
 */
import { sendRemoteContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `send-remote`. */
export const route = publicRoute(sendRemoteContract, run);
