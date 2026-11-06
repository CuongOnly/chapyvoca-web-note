/**
 * @file 05-source/shared/schemas/src/api/remote/send-remote.contract.ts
 * @purpose Hợp đồng `send-remote`: POST /api/remote/rooms/:code/send — điện thoại gửi lệnh, máy chiếu gửi trạng thái (server kiểm theo vai trò của khoá)
 * @exports sendRemoteContract
 * @reuses api/contract, remote/messages
 * @standards SEC-01 (.strict(); khoá phòng trong thân yêu cầu, không trong URL), SEC-21, TS-03
 * @change openspec/changes/phone-remote
 */
import { z } from "zod";
import { defineContract, none } from "../contract";
import { remoteCommandSchema, remoteStateSchema } from "../../remote/messages";

/** POST /api/remote/rooms/:code/send. */
export const sendRemoteContract = defineContract({
  action: "send-remote", method: "POST", path: "/api/remote/rooms/:code/send", auth: "public", status: 200, rate: "sync", bodyLimit: 16_384,
  params: z.object({ code: z.string().regex(/^[0-9]{6}$/) }).strict(), query: none, body: z.object({ key: z.string().regex(/^[A-Za-z0-9_-]{43}$/), message: z.union([remoteCommandSchema, remoteStateSchema]) }).strict(),
  response: z.object({ ok: z.literal(true) }).strict(),
});
