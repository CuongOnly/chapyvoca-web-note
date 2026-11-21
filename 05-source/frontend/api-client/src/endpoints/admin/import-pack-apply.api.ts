/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/import-pack-apply.api.ts
 * @purpose Lời gọi `import-pack-apply`: áp dụng tệp .xlsx vào gói HSK/Ngữ pháp trong 1 giao dịch
 * @exports importPackApply
 * @reuses @classplay/schemas (importPackApplyContract), http/request
 * @standards ADR-0006, SEC-25
 * @change openspec/changes/add-admin-hsk-cms
 */
import { importPackApplyContract } from "@classplay/schemas";
import { request, type RequestOptions } from "../../http/request";

/** POST /api/admin/zh-packs/import/apply. */
export function importPackApply(body: { readonly packKey: string; readonly file: string }, opts?: RequestOptions) {
  return request(importPackApplyContract, { body }, opts);
}
