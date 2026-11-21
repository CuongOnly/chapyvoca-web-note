/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/import-pack-preview.api.ts
 * @purpose Lời gọi `import-pack-preview`: xem trước nhập tệp .xlsx vào gói HSK/Ngữ pháp
 * @exports importPackPreview
 * @reuses @classplay/schemas (importPackPreviewContract), http/request
 * @standards ADR-0006, SEC-25
 * @change openspec/changes/add-admin-hsk-cms
 */
import { importPackPreviewContract } from "@classplay/schemas";
import { request, type RequestOptions } from "../../http/request";

/** POST /api/admin/zh-packs/import/preview. */
export function importPackPreview(body: { readonly packKey: string; readonly file: string }, opts?: RequestOptions) {
  return request(importPackPreviewContract, { body }, opts);
}
