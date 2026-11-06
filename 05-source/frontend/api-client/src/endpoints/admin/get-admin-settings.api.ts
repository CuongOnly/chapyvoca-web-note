/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-admin-settings.api.ts
 * @purpose Gọi hành động `get-admin-settings` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports getAdminSettings
 * @reuses http/request, @classplay/schemas (getAdminSettingsContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-admin-console
 */
import { getAdminSettingsContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `get-admin-settings`. */
export function getAdminSettings(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getAdminSettingsContract, input, options);
}
