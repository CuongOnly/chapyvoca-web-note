/**
 * @file 05-source/backend/server/src/modules/remote/close-remote-room/route.ts
 * @purpose POST — publicRoute(closeRemoteRoomContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards SEC-01, TS-03
 * @change openspec/changes/phone-remote
 */
import { closeRemoteRoomContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `close-remote-room`. */
export const route = publicRoute(closeRemoteRoomContract, run);
