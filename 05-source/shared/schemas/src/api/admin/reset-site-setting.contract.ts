/**
 * @file 05-source/shared/schemas/src/api/admin/reset-site-setting.contract.ts
 * @purpose Hợp đồng HTTP của `reset-site-setting`: POST /api/admin/settings/:key/reset — đưa một cài đặt về mặc định trong code; phản hồi .strict()
 * @exports resetSiteSettingContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12, ADR-0013
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/admin/settings/:key/reset. */
export const resetSiteSettingContract = defineContract({
  action: "reset-site-setting", method: "POST", path: "/api/admin/settings/:key/reset", auth: "admin", status: 200,
  params: z.object({ key: z.string().regex(/^[a-z][a-zA-Z0-9.]{2,120}$/) }).strict(),
  query: none,
  body: none,
  response: z.object({ ok: z.literal(true) }).strict(),
});
