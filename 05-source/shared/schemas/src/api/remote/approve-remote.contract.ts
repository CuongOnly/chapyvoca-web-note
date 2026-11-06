/**
 * @file 05-source/shared/schemas/src/api/remote/approve-remote.contract.ts
 * @purpose Hợp đồng `approve-remote`: POST /api/remote/rooms/:code/approve — máy chiếu cho phép / từ chối điện thoại đang chờ
 * @exports approveRemoteContract
 * @reuses api/contract, remote/messages
 * @standards SEC-01 (.strict(); khoá phòng trong thân yêu cầu, không trong URL), SEC-21, TS-03
 * @change openspec/changes/phone-remote
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/remote/rooms/:code/approve. */
export const approveRemoteContract = defineContract({
  action: "approve-remote", method: "POST", path: "/api/remote/rooms/:code/approve", auth: "public", status: 200,
  params: z.object({ code: z.string().regex(/^[0-9]{6}$/) }).strict(), query: none, body: z.object({ key: z.string().regex(/^[A-Za-z0-9_-]{43}$/), approve: z.boolean() }).strict(),
  response: z.object({ ok: z.literal(true) }).strict(),
});
