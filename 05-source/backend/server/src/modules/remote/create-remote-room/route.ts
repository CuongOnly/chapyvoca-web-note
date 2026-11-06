/**
 * @file 05-source/backend/server/src/modules/remote/create-remote-room/route.ts
 * @purpose POST — publicRoute(createRemoteRoomContract) → service. Chỉ HTTP.
 * @exports route
 * @reuses core/http/route-from-contract
 * @standards SEC-01, TS-03
 * @change openspec/changes/phone-remote
 */
import { createRemoteRoomContract } from "@classplay/schemas";
import { publicRoute } from "../../../core/http/route-from-contract";
import { run } from "./service";

/** Route `create-remote-room`. */
export const route = publicRoute(createRemoteRoomContract, run);
