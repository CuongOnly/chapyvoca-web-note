/**
 * @file 05-source/shared/schemas/src/api/admin/set-site-setting.contract.ts
 * @purpose Hợp đồng HTTP của `set-site-setting`: POST /api/admin/settings/:key — đặt một cài đặt (giá trị kiểm bằng registry; sai → 400 error.setting.invalid); phản hồi .strict()
 * @exports setSiteSettingContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12, ADR-0013
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/admin/settings/:key. */
export const setSiteSettingContract = defineContract({
  action: "set-site-setting", method: "POST", path: "/api/admin/settings/:key", auth: "admin", status: 200,
  params: z.object({ key: z.string().regex(/^[a-z][a-zA-Z0-9.]{2,120}$/) }).strict(),
  query: none,
  body: z.object({ value: z.unknown() }).strict(),
  response: z.object({ ok: z.literal(true) }).strict(),
});
