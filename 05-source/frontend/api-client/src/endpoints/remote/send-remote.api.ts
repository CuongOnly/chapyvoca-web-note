/**
 * @file 05-source/frontend/api-client/src/endpoints/remote/send-remote.api.ts
 * @purpose Gọi hành động `send-remote` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports sendRemote
 * @reuses http/request, @classplay/schemas (sendRemoteContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/phone-remote
 */
import { sendRemoteContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `send-remote`. */
export function sendRemote(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(sendRemoteContract, input, options);
}
