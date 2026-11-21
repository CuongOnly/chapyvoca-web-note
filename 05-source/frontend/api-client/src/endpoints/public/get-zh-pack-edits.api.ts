/**
 * @file 05-source/frontend/api-client/src/endpoints/public/get-zh-pack-edits.api.ts
 * @purpose Lời gọi `get-zh-pack-edits`: đọc bản sửa công khai của 1 gói HSK/Ngữ pháp
 * @exports getZhPackEdits
 * @reuses @classplay/schemas (getZhPackEditsContract), http/request
 * @standards ADR-0006
 * @change openspec/changes/add-admin-hsk-cms
 */
import { getZhPackEditsContract } from "@classplay/schemas";
import { request, type RequestOptions } from "../../http/request";

/** GET /api/public/zh-pack-edits/:packKey. */
export function getZhPackEdits(packKey: string, opts?: RequestOptions) {
  return request(getZhPackEditsContract, { params: { packKey } }, opts);
}
