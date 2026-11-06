/**
 * @file 05-source/backend/server/src/modules/remote/index.ts
 * @purpose Danh sách route của nhóm remote (một dòng mỗi hành động; luồng SSE đăng ký riêng ở core/remote/events-route)
 * @exports remoteModule
 * @reuses core/app/register-modules
 * @standards TS-07, CC-01
 * @change openspec/changes/phone-remote
 */
import type { RouteDef } from "../../core/http/route-from-contract";
import { route as approveRemote } from "./approve-remote/route";
import { route as closeRemoteRoom } from "./close-remote-room/route";
import { route as createRemoteRoom } from "./create-remote-room/route";
import { route as joinRemoteRoom } from "./join-remote-room/route";
import { route as sendRemote } from "./send-remote/route";

/** Route của nhóm remote. */
export const remoteModule: readonly RouteDef[] = [createRemoteRoom, joinRemoteRoom, approveRemote, sendRemote, closeRemoteRoom];
