/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/reset-site-setting.api.ts
 * @purpose Gọi hành động `reset-site-setting` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports resetSiteSetting
 * @reuses http/request, @classplay/schemas (resetSiteSettingContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-admin-console
 */
import { resetSiteSettingContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `reset-site-setting`. */
export function resetSiteSetting(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(resetSiteSettingContract, input, options);
}
