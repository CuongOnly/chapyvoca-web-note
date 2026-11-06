/**
 * @file 05-source/backend/server/src/modules/remote/approve-remote/service.ts
 * @purpose Use-case `approve-remote`: máy chiếu duyệt / từ chối điện thoại. Không SQL (phòng trong bộ nhớ), không HTTP.
 * @exports run
 * @reuses core/remote/{room-store,room-error}
 * @standards CC-04, CC-12, SEC-12, SEC-21
 * @change openspec/changes/phone-remote
 */
import type { approveRemoteContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { roomsOf, unwrapRoom } from "../../../core/remote/room-error";

/** Chạy `approve-remote`. */
export function run(input: RouteInput<typeof approveRemoteContract>, deps: AppDeps) {
  unwrapRoom(roomsOf(deps).approve(input.params.code, input.body.key, input.body.approve, Date.now()));
  return Promise.resolve({ ok: true as const });
}
