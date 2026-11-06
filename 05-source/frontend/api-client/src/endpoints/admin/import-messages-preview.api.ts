/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/import-messages-preview.api.ts
 * @purpose Gọi hành động `import-messages-preview` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports importMessagesPreview
 * @reuses http/request, @classplay/schemas (importMessagesPreviewContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-admin-console
 */
import { importMessagesPreviewContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `import-messages-preview`. */
export function importMessagesPreview(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(importMessagesPreviewContract, input, options);
}
