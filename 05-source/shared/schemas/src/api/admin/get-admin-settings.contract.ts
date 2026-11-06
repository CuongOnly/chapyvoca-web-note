/**
 * @file 05-source/shared/schemas/src/api/admin/get-admin-settings.contract.ts
 * @purpose Hợp đồng HTTP của `get-admin-settings`: GET /api/admin/settings — các cài đặt đã đặt (ai, lúc nào) cho màn hình quản trị; phản hồi .strict()
 * @exports getAdminSettingsContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12, ADR-0013
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/admin/settings. */
export const getAdminSettingsContract = defineContract({
  action: "get-admin-settings", method: "GET", path: "/api/admin/settings", auth: "admin", status: 200,
  params: none,
  query: none,
  body: none,
  response: z.object({ settings: z.array(z.object({ key: z.string(), value: z.unknown(), updatedAt: z.string(), updatedBy: z.string() }).strict()) }).strict(),
});
