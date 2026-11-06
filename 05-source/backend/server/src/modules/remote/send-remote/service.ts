/**
 * @file 05-source/backend/server/src/modules/remote/send-remote/service.ts
 * @purpose Use-case `send-remote`: chuyển tin cho bên kia; vai trò suy từ khoá: điện thoại chỉ gửi lệnh, máy chiếu chỉ gửi trạng thái. Không SQL (phòng trong bộ nhớ), không HTTP.
 * @exports run
 * @reuses core/remote/{room-store,room-error}
 * @standards CC-04, CC-12, SEC-12, SEC-21
 * @change openspec/changes/phone-remote
 */
import type { sendRemoteContract } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { HttpError } from "../../../core/http/http-error";
import { roomsOf, unwrapRoom } from "../../../core/remote/room-error";

const BAD_REQUEST = 400;

/** Chạy `send-remote`. */
export function run(input: RouteInput<typeof sendRemoteContract>, deps: AppDeps) {
  const rooms = roomsOf(deps);
  const now = Date.now();
  const role = unwrapRoom(rooms.roleOf(input.params.code, input.body.key, now));
  const isCommand = "type" in input.body.message;
  if ((role === "phone") !== isCommand) throw new HttpError(BAD_REQUEST, "error.validation"); // sai vai trò
  unwrapRoom(rooms.send(input.params.code, input.body.key, { from: role, message: input.body.message }, now));
  return Promise.resolve({ ok: true as const });
}
