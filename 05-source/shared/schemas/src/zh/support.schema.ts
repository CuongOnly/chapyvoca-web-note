/**
 * @file 05-source/shared/schemas/src/zh/support.schema.ts
 * @purpose Hình dạng dùng chung của Hỏi đáp Chapy: nguồn trích dẫn (loại, nhãn, đường dẫn nội bộ), tin nhắn (học viên / trợ lý / người hỗ trợ, kèm đánh giá 👍/👎), cuộc hỏi đáp, bài hướng dẫn, cài đặt trợ lý (không có khoá API)
 * @exports SUPPORT_STATUSES, supportSourceSchema, supportMessageSchema, SupportMessage, supportThreadSchema, SupportThread, helpArticleSchema, HelpArticle, assistantSettingsSchema, AssistantSettings, uuidSchema
 * @reuses zod
 * @standards SEC-01 (không email/id người dùng), SEC-07, SEC-20 (đường dẫn nguồn chỉ nội bộ), ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";

/** Trạng thái cuộc hỏi đáp. */
export const SUPPORT_STATUSES = ["open", "needs_human", "handled"] as const;
/** UUID. */
export const uuidSchema = z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
const when = z.string().max(40);

/** Một nguồn trợ lý đã dùng (đường dẫn nội bộ, bắt đầu bằng "/"). */
export const supportSourceSchema = z.object({
  kind: z.enum(["grammar", "word", "sentence", "career", "help"]),
  label: z.string().max(120),
  href: z.string().regex(/^\/(?!\/)[a-z0-9/?=&#%._-]{0,200}$/i), // chỉ đường dẫn nội bộ (không //host)
}).strict();

/** Một tin nhắn. */
export const supportMessageSchema = z.object({
  id: z.number().int(), role: z.enum(["user", "assistant", "admin"]), body: z.string().max(4000),
  sources: z.array(supportSourceSchema).max(6), at: when,
  rating: z.union([z.literal(1), z.literal(-1)]).nullable().optional(), // đánh giá của học viên (chỉ câu trả lời)
}).strict();
/** Tin đã kiểm. */
export type SupportMessage = z.output<typeof supportMessageSchema>;

/** Một cuộc hỏi đáp (danh sách). */
export const supportThreadSchema = z.object({
  id: uuidSchema, title: z.string().max(120), status: z.enum(SUPPORT_STATUSES), unread: z.boolean(),
  lastMessageAt: when, preview: z.string().max(120).nullable(), learnerName: z.string().max(40),
  needsReview: z.boolean().optional(), // có câu trả lời bị đánh giá "chưa đúng" chưa được người hỗ trợ trả lời
}).strict();
/** Cuộc đã kiểm. */
export type SupportThread = z.output<typeof supportThreadSchema>;

/** Bài hướng dẫn. */
export const helpArticleSchema = z.object({
  id: uuidSchema.nullable(), title: z.string().trim().min(2).max(160), body: z.string().trim().min(1).max(20000), published: z.boolean(),
}).strict();
/** Bài đã kiểm. */
export type HelpArticle = z.output<typeof helpArticleSchema>;

/** Cài đặt trợ lý (không có khoá API). */
export const assistantSettingsSchema = z.object({
  enabled: z.boolean(), model: z.string().regex(/^[a-z0-9.-]{1,60}$/), extra: z.string().max(2000), dailyQuota: z.number().int().min(1).max(200),
}).strict();
/** Cài đặt đã kiểm. */
export type AssistantSettings = z.output<typeof assistantSettingsSchema>;
