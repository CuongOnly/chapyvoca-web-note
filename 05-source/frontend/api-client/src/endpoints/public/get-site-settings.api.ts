/**
 * @file 05-source/frontend/api-client/src/endpoints/public/get-site-settings.api.ts
 * @purpose Gọi hành động `get-site-settings` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports getSiteSettings
 * @reuses http/request, @classplay/schemas (getSiteSettingsContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-admin-console
 */
import { getSiteSettingsContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `get-site-settings`. */
export function getSiteSettings(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getSiteSettingsContract, input, options);
}
