/**
 * @file 05-source/frontend/api-client/src/endpoints/remote/join-remote-room.api.ts
 * @purpose Gọi hành động `join-remote-room` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports joinRemoteRoom
 * @reuses http/request, @classplay/schemas (joinRemoteRoomContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/phone-remote
 */
import { joinRemoteRoomContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `join-remote-room`. */
export function joinRemoteRoom(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(joinRemoteRoomContract, input, options);
}
