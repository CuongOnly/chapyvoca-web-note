/**
 * @file 05-source/frontend/api-client/src/endpoints/health/get-health.api.ts
 * @purpose Gọi hành động `get-health` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports getHealth
 * @reuses http/request, @classplay/schemas (getHealthContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/sync-v1
 */
import { getHealthContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `get-health`. */
export function getHealth(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getHealthContract, input, options);
}
