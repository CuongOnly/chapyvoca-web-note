/**
 * @file 05-source/shared/schemas/src/api/admin/import-messages-preview.contract.ts
 * @purpose Hợp đồng HTTP của `import-messages-preview`: POST /api/admin/messages/import/preview — đọc .xlsx (base64) và trả xem trước từng dòng (mới / đổi / giữ nguyên / bị từ chối + lý do); chưa ghi gì
 * @exports importMessagesPreviewContract
 * @reuses api/contract
 * @standards SEC-25, TS-03, ADR-0013 §4
 * @change openspec/changes/add-translation-manager
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/admin/messages/import/preview. */
export const importMessagesPreviewContract = defineContract({
  action: "import-messages-preview", method: "POST", path: "/api/admin/messages/import/preview", auth: "admin", status: 200, rate: "reset", bodyLimit: 2_800_000, // tệp ≤ 2 MB → base64 ≤ 2,67 MB
  params: none,
  query: none,
  body: z.object({ file: z.base64().max(2_670_000) }).strict(),
  response: z.object({ rows: z.array(z.object({
    row: z.number().int(), key: z.string(), en: z.string(),
    status: z.enum(["new", "changed", "unchanged", "rejected"]), reason: z.string().nullable(),
  }).strict()) }).strict(),
});
