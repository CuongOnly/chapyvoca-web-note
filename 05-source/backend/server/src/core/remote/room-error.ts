/**
 * @file 05-source/backend/server/src/core/remote/room-error.ts
 * @purpose Lỗi kho phòng → HttpError ổn định (không lộ phòng có tồn tại hay không với khoá sai)
 * @exports unwrapRoom, roomsOf
 * @reuses core/http/http-error, core/remote/room-store, core/app/app-deps
 * @standards SQL-08 (ánh xạ một chỗ), SEC-04
 * @change openspec/changes/phone-remote
 */
import type { AppDeps } from "../app/app-deps";
import { HttpError } from "../http/http-error";
import type { RoomError, RoomStore } from "./room-store";

const NOT_FOUND = 404;
const FORBIDDEN = 403;
const CONFLICT = 409;
const UNAVAILABLE = 503;
const ERRORS: ReadonlySet<string> = new Set(["not_found", "forbidden", "taken", "busy"]);

/** Là lỗi kho phòng? */
const isRoomError = (r: unknown): r is RoomError => typeof r === "string" && ERRORS.has(r);

/** HttpError cho một lỗi. */
function toHttp(e: RoomError): HttpError {
  switch (e) {
    case "not_found": return new HttpError(NOT_FOUND, "error.notFound");
    case "forbidden": return new HttpError(FORBIDDEN, "error.forbidden");
    case "taken": return new HttpError(CONFLICT, "error.forbidden");
    case "busy": return new HttpError(UNAVAILABLE, "error.unavailable");
  }
}

/** Giá trị hoặc ném HttpError cho lỗi kho phòng. */
export function unwrapRoom<T>(r: T | RoomError): T {
  if (isRoomError(r)) throw toHttp(r);
  return r;
}

/** Kho phòng của app (buildApp luôn gắn). */
export function roomsOf(deps: AppDeps): RoomStore {
  if (!deps.remote) throw new HttpError(UNAVAILABLE, "error.unavailable");
  return deps.remote;
}
