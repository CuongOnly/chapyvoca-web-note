/**
 * @file 05-source/shared/schemas/src/api/learner/ask-chapy.contract.ts
 * @purpose Hợp đồng `ask-chapy`: học viên hỏi (mở cuộc mới khi threadId null); trợ lý Chapy trả lời từ dữ liệu của web nếu đang bật + còn hạn mức
 * @exports askChapyContract
 * @reuses api/contract, zh/support.schema
 * @standards SEC-01, SEC-07, ADR-0006, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { supportMessageSchema, uuidSchema } from "../../zh/support.schema";
import { defineContract, none } from "../contract";

/** POST /api/learner/support/ask. */
export const askChapyContract = defineContract({
  action: "ask-chapy", method: "POST", path: "/api/learner/support/ask", auth: "learner", status: 200, rate: "ai",
  params: none, query: none, body: z.object({ threadId: uuidSchema.nullable(), message: z.string().trim().min(1).max(1000) }).strict(),
  response: z.object({ threadId: uuidSchema, answer: supportMessageSchema.nullable(), ai: z.enum(["ok", "off", "quota", "error"]), quotaLeft: z.number().int().min(0) }).strict(),
});
