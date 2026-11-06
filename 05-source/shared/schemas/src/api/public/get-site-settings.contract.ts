/**
 * @file 05-source/shared/schemas/src/api/public/get-site-settings.contract.ts
 * @purpose Hợp đồng HTTP của `get-site-settings`: GET /api/public/settings — cài đặt đang áp dụng (đã gộp mặc định) + phiên bản; phản hồi .strict()
 * @exports getSiteSettingsContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12, ADR-0013
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/public/settings. */
export const getSiteSettingsContract = defineContract({
  action: "get-site-settings", method: "GET", path: "/api/public/settings", auth: "public", status: 200,
  params: none,
  query: none,
  body: none,
  response: z.object({ values: z.record(z.string(), z.unknown()) }).strict(),
});
