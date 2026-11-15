/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/import-words-apply.api.ts
 * @purpose Gọi hành động `import-words-apply` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports importWordsApply
 * @reuses http/request, @classplay/schemas (importWordsApplyContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-dictionary-excel
 */
import { importWordsApplyContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `import-words-apply`. */
export function importWordsApply(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(importWordsApplyContract, input, options);
}
