/**
 * @file 05-source/backend/server/src/modules/remote/create-remote-room/service.ts
 * @purpose Use-case `create-remote-room`: máy chiếu mở phòng ghép (mã 6 số + khoá máy chủ). Không SQL (phòng trong bộ nhớ), không HTTP.
 * @exports run
 * @reuses core/remote/{room-store,room-error}
 * @standards CC-04, CC-12, SEC-12, SEC-21
 * @change openspec/changes/phone-remote
 */
import type { createRemoteRoomContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { roomsOf, unwrapRoom } from "../../../core/remote/room-error";

/** Chạy `create-remote-room`. */
export function run(input: RouteInput<typeof createRemoteRoomContract>, deps: AppDeps) {
  return Promise.resolve(unwrapRoom(roomsOf(deps).create(Date.now(), input.client)));
}
