/**
 * @file 05-source/shared/schemas/src/api/admin/import-pack-apply.contract.ts
 * @purpose Hợp đồng `import-pack-apply`: POST /api/admin/zh-packs/import/apply — server đọc & kiểm lại tệp .xlsx rồi ghi toàn bộ dòng hợp lệ (new/changed) trong 1 giao dịch
 * @exports importPackApplyContract
 * @reuses api/contract, zh/zh-pack-edit.schema
 * @standards SEC-01, SEC-25, ADR-0006
 * @change openspec/changes/add-admin-hsk-cms
 */
import { z } from "zod";
import { zhPackKeySchema } from "../../zh/zh-pack-edit.schema";
import { defineContract, none } from "../contract";

/** POST /api/admin/zh-packs/import/apply. */
export const importPackApplyContract = defineContract({
  action: "import-pack-apply", method: "POST", path: "/api/admin/zh-packs/import/apply", auth: "admin", status: 200, rate: "reset", bodyLimit: 2_800_000,
  params: none,
  query: none,
  body: z.object({ packKey: zhPackKeySchema, file: z.base64().max(2_670_000) }).strict(),
  response: z.object({ packKey: zhPackKeySchema, applied: z.number().int().nonnegative(), rejected: z.number().int().nonnegative() }).strict(),
});
