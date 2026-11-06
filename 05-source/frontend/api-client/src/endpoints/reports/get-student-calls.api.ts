/**
 * @file 05-source/frontend/api-client/src/endpoints/reports/get-student-calls.api.ts
 * @purpose Gọi hành động `get-student-calls` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports getStudentCalls
 * @reuses http/request, @classplay/schemas (getStudentCallsContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/sync-v1
 */
import { getStudentCallsContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `get-student-calls`. */
export function getStudentCalls(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getStudentCallsContract, input, options);
}
