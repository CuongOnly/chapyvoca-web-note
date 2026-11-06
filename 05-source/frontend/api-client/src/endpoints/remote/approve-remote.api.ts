/**
 * @file 05-source/frontend/api-client/src/endpoints/remote/approve-remote.api.ts
 * @purpose Gọi hành động `approve-remote` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports approveRemote
 * @reuses http/request, @classplay/schemas (approveRemoteContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/phone-remote
 */
import { approveRemoteContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `approve-remote`. */
export function approveRemote(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(approveRemoteContract, input, options);
}
