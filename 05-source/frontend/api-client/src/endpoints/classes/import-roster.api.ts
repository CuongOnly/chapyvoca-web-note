/**
 * @file 05-source/frontend/api-client/src/endpoints/classes/import-roster.api.ts
 * @purpose Gọi hành động `import-roster` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports importRoster
 * @reuses http/request, @classplay/schemas (importRosterContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/sync-v1
 */
import { importRosterContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `import-roster`. */
export function importRoster(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(importRosterContract, input, options);
}
