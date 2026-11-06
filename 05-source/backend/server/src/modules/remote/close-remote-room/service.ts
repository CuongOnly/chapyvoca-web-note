/**
 * @file 05-source/backend/server/src/modules/remote/close-remote-room/service.ts
 * @purpose Use-case `close-remote-room`: máy chiếu đóng phòng. Không SQL (phòng trong bộ nhớ), không HTTP.
 * @exports run
 * @reuses core/remote/{room-store,room-error}
 * @standards CC-04, CC-12, SEC-12, SEC-21
 * @change openspec/changes/phone-remote
 */
import type { closeRemoteRoomContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { roomsOf, unwrapRoom } from "../../../core/remote/room-error";

/** Chạy `close-remote-room`. */
export function run(input: RouteInput<typeof closeRemoteRoomContract>, deps: AppDeps) {
  unwrapRoom(roomsOf(deps).close(input.params.code, input.body.key, Date.now()));
  return Promise.resolve({ ok: true as const });
}
