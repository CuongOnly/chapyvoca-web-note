/**
 * @file 05-source/shared/schemas/src/api/learner/send-support-message.contract.ts
 * @purpose Hợp đồng `send-support-message` (add-launch-access — "chat sẽ tạo messenger kết nối từ người dùng đến trang admin"): học viên nhắn thẳng cho đội ChapyVoca, KHÔNG qua AI — tin vào cuộc (mới hoặc cũ) và cuộc chuyển sang "cần người" để hiện ngay trong hộp thư quản trị
 * @exports sendSupportMessageContract
 * @reuses api/contract, zh/support.schema
 * @standards SEC-01, SEC-04, ADR-0018
 * @change openspec/changes/add-launch-access
 */
import { z } from "zod";
import { uuidSchema } from "../../zh/support.schema";
import { defineContract, none } from "../contract";

/** POST /api/learner/support/messages. */
export const sendSupportMessageContract = defineContract({
  action: "send-support-message", method: "POST", path: "/api/learner/support/messages", auth: "learner", status: 200, rate: "ai",
  params: none, query: none,
  body: z.object({ threadId: uuidSchema.nullable(), message: z.string().trim().min(1).max(1000) }).strict(),
  response: z.object({ threadId: uuidSchema }).strict(),
});
