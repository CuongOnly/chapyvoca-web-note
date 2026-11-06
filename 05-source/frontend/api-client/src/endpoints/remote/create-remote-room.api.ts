/**
 * @file 05-source/frontend/api-client/src/endpoints/remote/create-remote-room.api.ts
 * @purpose Gọi hành động `create-remote-room` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports createRemoteRoom
 * @reuses http/request, @classplay/schemas (createRemoteRoomContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/phone-remote
 */
import { createRemoteRoomContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `create-remote-room`. */
export function createRemoteRoom(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(createRemoteRoomContract, input, options);
}
