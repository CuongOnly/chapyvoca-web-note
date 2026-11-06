/**
 * @file 05-source/shared/schemas/src/api/admin/import-messages-apply.contract.ts
 * @purpose Hợp đồng HTTP của `import-messages-apply`: POST /api/admin/messages/import/apply — áp các dòng đã duyệt trong MỘT giao dịch (server kiểm lại từng dòng)
 * @exports importMessagesApplyContract
 * @reuses api/contract
 * @standards SEC-25, TS-03, ADR-0013 §4
 * @change openspec/changes/add-translation-manager
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/admin/messages/import/apply. */
export const importMessagesApplyContract = defineContract({
  action: "import-messages-apply", method: "POST", path: "/api/admin/messages/import/apply", auth: "admin", status: 200,
  params: none,
  query: none,
  body: z.object({ rows: z.array(z.object({ key: z.string().max(200), en: z.string().max(2000) }).strict()).max(5000) }).strict(),
  response: z.object({ applied: z.number().int().min(0), rejected: z.number().int().min(0) }).strict(),
});
