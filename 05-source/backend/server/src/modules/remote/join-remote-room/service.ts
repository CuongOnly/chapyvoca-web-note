/**
 * @file 05-source/backend/server/src/modules/remote/join-remote-room/service.ts
 * @purpose Use-case `join-remote-room`: điện thoại xin vào phòng (chờ duyệt). Không SQL (phòng trong bộ nhớ), không HTTP.
 * @exports run
 * @reuses core/remote/{room-store,room-error}
 * @standards CC-04, CC-12, SEC-12, SEC-21
 * @change openspec/changes/phone-remote
 */
import type { joinRemoteRoomContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { roomsOf, unwrapRoom } from "../../../core/remote/room-error";

/** Chạy `join-remote-room`. */
export function run(input: RouteInput<typeof joinRemoteRoomContract>, deps: AppDeps) {
  return Promise.resolve(unwrapRoom(roomsOf(deps).join(input.params.code, Date.now(), input.client)));
}
