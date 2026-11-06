/**
 * @file 05-source/shared/schemas/src/api/remote/join-remote-room.contract.ts
 * @purpose Hợp đồng `join-remote-room`: POST /api/remote/rooms/:code/join — điện thoại xin vào phòng (chờ máy chiếu duyệt); nhóm giới hạn login chống dò mã
 * @exports joinRemoteRoomContract
 * @reuses api/contract, remote/messages
 * @standards SEC-01 (.strict(); khoá phòng trong thân yêu cầu, không trong URL), SEC-21, TS-03
 * @change openspec/changes/phone-remote
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/remote/rooms/:code/join. */
export const joinRemoteRoomContract = defineContract({
  action: "join-remote-room", method: "POST", path: "/api/remote/rooms/:code/join", auth: "public", status: 200, rate: "login",
  params: z.object({ code: z.string().regex(/^[0-9]{6}$/) }).strict(), query: none, body: none,
  response: z.object({ phoneKey: z.string().regex(/^[A-Za-z0-9_-]{43}$/), confirm: z.string().regex(/^[0-9]{3}$/) }).strict(),
});
