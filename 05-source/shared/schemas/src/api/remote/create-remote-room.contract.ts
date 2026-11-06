/**
 * @file 05-source/shared/schemas/src/api/remote/create-remote-room.contract.ts
 * @purpose Hợp đồng `create-remote-room`: POST /api/remote/rooms — máy chiếu mở phòng ghép, nhận mã 6 số + khoá máy chủ (giữ trong bộ nhớ trang)
 * @exports createRemoteRoomContract
 * @reuses api/contract, remote/messages
 * @standards SEC-01 (.strict(); khoá phòng trong thân yêu cầu, không trong URL), SEC-21, TS-03
 * @change openspec/changes/phone-remote
 */
import { z } from "zod";
import { defineContract, none } from "../contract";

/** POST /api/remote/rooms. */
export const createRemoteRoomContract = defineContract({
  action: "create-remote-room", method: "POST", path: "/api/remote/rooms", auth: "public", status: 201, rate: "reset",
  params: none, query: none, body: none,
  response: z.object({ code: z.string().regex(/^[0-9]{6}$/), hostKey: z.string().regex(/^[A-Za-z0-9_-]{43}$/) }).strict(),
});
