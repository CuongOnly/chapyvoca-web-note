/**
 * @file 05-source/shared/schemas/src/api/admin/get-admin-audit.contract.ts
 * @purpose Hợp đồng HTTP của `get-admin-audit`: GET /api/admin/audit — 200 thao tác quản trị gần nhất; phản hồi .strict()
 * @exports getAdminAuditContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12, ADR-0013
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/admin/audit. */
export const getAdminAuditContract = defineContract({
  action: "get-admin-audit", method: "GET", path: "/api/admin/audit", auth: "admin", status: 200,
  params: none,
  query: none,
  body: none,
  response: z.object({ entries: z.array(z.object({ id: z.string(), actor: z.string(), action: z.string(), target: z.string(), at: z.string() }).strict()) }).strict(),
});
