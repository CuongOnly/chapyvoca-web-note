/**
 * @file 05-source/frontend/api-client/src/endpoints/remote/close-remote-room.api.ts
 * @purpose Gọi hành động `close-remote-room` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports closeRemoteRoom
 * @reuses http/request, @classplay/schemas (closeRemoteRoomContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/phone-remote
 */
import { closeRemoteRoomContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `close-remote-room`. */
export function closeRemoteRoom(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(closeRemoteRoomContract, input, options);
}
