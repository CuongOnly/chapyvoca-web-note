/**
 * @file 05-source/shared/schemas/src/api/health/get-health.contract.ts
 * @purpose Hợp đồng HTTP của `get-health`: GET /api/health — công khai, chỉ trạng thái (không phiên bản, không chi tiết nội bộ)
 * @exports getHealthContract
 * @reuses api/contract
 * @standards SEC-01, TS-03
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** GET /api/health → ping CSDL. */
export const getHealthContract = defineContract({
  action: "get-health", method: "GET", path: "/api/health", auth: "public", status: 200,
  params: none,
  query: none,
  body: none,
  response: z.object({ status: z.enum(["ok", "degraded"]) }).strict(),
});
