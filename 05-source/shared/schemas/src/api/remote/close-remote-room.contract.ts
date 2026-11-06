/**
 * @file 05-source/shared/schemas/src/api/remote/close-remote-room.contract.ts
 * @purpose Hợp đồng `close-remote-room`: POST /api/remote/rooms/:code/close — máy chiếu đóng phòng (điện thoại nhận closed)
 * @exports closeRemoteRoomContract
 * @reuses api/contract, remote/messages
 * @standards SEC-01 (.strict(); khoá phòng trong thân yêu cầu, không trong URL), SEC-21, TS-03
 * @change openspec/changes/phone-remote
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/remote/rooms/:code/close. */
export const closeRemoteRoomContract = defineContract({
  action: "close-remote-room", method: "POST", path: "/api/remote/rooms/:code/close", auth: "public", status: 200,
  params: z.object({ code: z.string().regex(/^[0-9]{6}$/) }).strict(), query: none, body: z.object({ key: z.string().regex(/^[A-Za-z0-9_-]{43}$/) }).strict(),
  response: z.object({ ok: z.literal(true) }).strict(),
});
