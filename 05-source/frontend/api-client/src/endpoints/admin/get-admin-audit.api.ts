/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/get-admin-audit.api.ts
 * @purpose Gọi hành động `get-admin-audit` theo hợp đồng dùng chung (một file mỗi hành động)
 * @exports getAdminAudit
 * @reuses http/request, @classplay/schemas (getAdminAuditContract)
 * @standards CC-12, TS-03
 * @change openspec/changes/add-admin-console
 */
import { getAdminAuditContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** Gọi `get-admin-audit`. */
export function getAdminAudit(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(getAdminAuditContract, input, options);
}
