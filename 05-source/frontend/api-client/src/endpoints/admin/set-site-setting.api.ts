/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/set-site-setting.api.ts
 * @purpose Gọi hành động `set-site-setting` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports setSiteSetting
 * @reuses http/request, @classplay/schemas (setSiteSettingContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-admin-console
 */
import { setSiteSettingContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `set-site-setting`. */
export function setSiteSetting(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(setSiteSettingContract, input, options);
}
