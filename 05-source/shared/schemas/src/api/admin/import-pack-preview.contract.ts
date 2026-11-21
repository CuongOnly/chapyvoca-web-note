/**
 * @file 05-source/shared/schemas/src/api/admin/import-pack-preview.contract.ts
 * @purpose Hợp đồng `import-pack-preview`: POST /api/admin/zh-packs/import/preview — đọc tệp .xlsx (base64, ≤ 2 MB), đánh dấu từng dòng new/changed/unchanged/rejected kèm lý do; chưa ghi DB
 * @exports importPackPreviewContract
 * @reuses api/contract, zh/zh-pack-edit.schema
 * @standards SEC-01, SEC-25, ADR-0006
 * @change openspec/changes/add-admin-hsk-cms
 */
import { z } from "zod";
import { zhPackKeySchema } from "../../zh/zh-pack-edit.schema";
import { defineContract, none } from "../contract";

/** POST /api/admin/zh-packs/import/preview. */
export const importPackPreviewContract = defineContract({
  action: "import-pack-preview", method: "POST", path: "/api/admin/zh-packs/import/preview", auth: "admin", status: 200, rate: "reset", bodyLimit: 2_800_000,
  params: none,
  query: none,
  body: z.object({ packKey: zhPackKeySchema, file: z.base64().max(2_670_000) }).strict(),
  response: z.object({
    packKey: zhPackKeySchema,
    counts: z.object({ added: z.number().int(), changed: z.number().int(), unchanged: z.number().int(), rejected: z.number().int() }).strict(),
    rows: z.array(z.object({
      row: z.number().int(),
      itemId: z.number().int().nullable(),
      label: z.string(),
      status: z.enum(["new", "changed", "unchanged", "rejected"]),
      reason: z.string().nullable(),
    }).strict()),
  }).strict(),
});
