/**
 * @file 05-source/frontend/api-client/src/endpoints/admin/import-career-preview.api.ts
 * @purpose Gọi `import-career-preview` (POST /api/admin/careers/import/preview)
 * @exports importCareerPreview
 * @reuses http/request
 * @standards ADR-0006
 * @change openspec/changes/add-career-content
 */
import { importCareerPreviewContract } from "@classplay/schemas";
import { request, type RequestInput, type RequestOptions } from "../../http/request";

/** POST /api/admin/careers/import/preview. */
export function importCareerPreview(input: RequestInput = {}, options: RequestOptions = {}) {
  return request(importCareerPreviewContract, input, options);
}
