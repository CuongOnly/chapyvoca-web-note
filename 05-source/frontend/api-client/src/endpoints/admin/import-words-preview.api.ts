/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/import-words-preview.api.ts
 * @purpose Gọi hành động `import-words-preview` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports importWordsPreview
 * @reuses http/request, @classplay/schemas (importWordsPreviewContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-dictionary-excel
 */
import { importWordsPreviewContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `import-words-preview`. */
export function importWordsPreview(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(importWordsPreviewContract, input, options);
}
