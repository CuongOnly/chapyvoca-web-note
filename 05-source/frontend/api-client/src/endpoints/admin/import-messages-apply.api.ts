/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/import-messages-apply.api.ts
 * @purpose Gọi hành động `import-messages-apply` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports importMessagesApply
 * @reuses http/request, @classplay/schemas (importMessagesApplyContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-admin-console
 */
import { importMessagesApplyContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `import-messages-apply`. */
export function importMessagesApply(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(importMessagesApplyContract, input, options);
}
