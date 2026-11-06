/**
 * @file 05-source/frontend/api-client/src/endpoints/public/get-public-version.api.ts
 * @purpose Gọi hành động `get-public-version` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports getPublicVersion
 * @reuses http/request, @classplay/schemas (getPublicVersionContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-admin-console
 */
import { getPublicVersionContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `get-public-version`. */
export function getPublicVersion(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getPublicVersionContract, input, options);
}
