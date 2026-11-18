/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/import-career-apply.api.ts
 * @purpose Gọi `import-career-apply` (POST /api/admin/careers/import/apply)
 * @exports importCareerApply
 * @reuses http/request
 * @standards ADR-0006
 * @change openspec/changes/add-career-content
 */
import { importCareerApplyContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/admin/careers/import/apply. */
export function importCareerApply(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(importCareerApplyContract, input, options);
}
