/**
 * @file 05-source/shared/schemas/src/api/public/get-i18n.contract.ts
 * @purpose Hợp đồng HTTP của `get-i18n`: GET /api/public/i18n — bản dịch tiếng Anh đã xuất bản (client phủ lên từ điển đóng gói, ADR-0013 §3)
 * @exports getI18nContract
 * @reuses api/contract
 * @standards SEC-01, TS-03, ADR-0013 §3
 * @change openspec/changes/add-translation-manager
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/public/i18n. */
export const getI18nContract = defineContract({
  action: "get-i18n", method: "GET", path: "/api/public/i18n", auth: "public", status: 200,
  params: none,
  query: none,
  body: none,
  response: z.object({ en: z.record(z.string(), z.string()) }).strict(),
});
