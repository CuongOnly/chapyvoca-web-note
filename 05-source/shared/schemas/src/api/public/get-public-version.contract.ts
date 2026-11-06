/**
 * @file 05-source/shared/schemas/src/api/public/get-public-version.contract.ts
 * @purpose Hợp đồng HTTP của `get-public-version`: GET /api/public/version — phiên bản cài đặt (một số) để client chỉ tải lại khi đổi; phản hồi .strict()
 * @exports getPublicVersionContract
 * @reuses api/contract
 * @standards SEC-01 (.strict() response), TS-03, CC-12, ADR-0013
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/public/version. */
export const getPublicVersionContract = defineContract({
  action: "get-public-version", method: "GET", path: "/api/public/version", auth: "public", status: 200,
  params: none,
  query: none,
  body: none,
  response: z.object({ settings: z.number().int().min(0), i18n: z.number().int().min(0) }).strict(),
});
