/**
 * @file 05-source/shared/schemas/src/zh/zh-pack-edit.schema.ts
 * @purpose Hình dạng bản ghi đè & dòng hiển thị cho CMS quản trị gói HSK (Từ vựng mẫu, Động từ ly hợp, Lượng từ, Từ thương mại, Ngữ pháp): kiểm chặt packKey, giới hạn độ dài, chống path traversal
 * @exports ZH_PACK_KEY_RE, zhPackKeySchema, zhPackVocabPayloadSchema, zhPackGrammarPayloadSchema, zhPackPayloadSchema, zhPackEditRowSchema, zhPackItemSchema, ZhPackVocabPayload, ZhPackGrammarPayload, ZhPackPayload, ZhPackEditRow, ZhPackItem, isGrammarPackKey
 * @reuses zod
 * @standards SEC-24 (strict, giới hạn kích thước), TS-02, CC-01
 * @change openspec/changes/add-admin-hsk-cms
 */
import { z } from "zod";

/** Khớp đúng mã gói hợp lệ (khớp CHECK trong V0010__zh-pack-edits.sql). */
export const ZH_PACK_KEY_RE = /^(vocab:(tu_vung_mau|luong_tu|dong_tu_ly_hop|tu_thuong_mai):(1|2|3|4|5|6|7-9)|grammar:(1|2|3|4|5|6|7-9))$/;

/** Mã gói hợp lệ. */
export const zhPackKeySchema = z.string().regex(ZH_PACK_KEY_RE);

/** Kiểm tra gói có phải Ngữ pháp không. */
export function isGrammarPackKey(packKey: string): boolean {
  return packKey.startsWith("grammar:");
}

/** Nội dung một mục từ vựng / động từ ly hợp / lượng từ / từ thương mại. */
export const zhPackVocabPayloadSchema = z.object({
  zh: z.string().trim().min(1).max(120),
  pinyin: z.string().trim().max(120),
  hanViet: z.string().trim().max(120),
  meaning: z.string().trim().min(1).max(600),
  wordType: z.string().trim().max(120),
  lesson: z.string().trim().max(120),
  examples: z.string().max(4000).optional(),
  usage: z.string().max(4000).optional(),
}).strict();

/** Nội dung một điểm ngữ pháp. */
export const zhPackGrammarPayloadSchema = z.object({
  title: z.string().trim().min(1).max(600),
  explanation: z.string().trim().min(1).max(4000),
  examples: z.string().max(4000),
}).strict();

/** Payload chung (từ vựng hoặc ngữ pháp). */
export const zhPackPayloadSchema = z.union([zhPackVocabPayloadSchema, zhPackGrammarPayloadSchema]);

/** Một bản ghi đè lưu trong DB. */
export const zhPackEditRowSchema = z.object({
  itemId: z.number().int().nonnegative(),
  op: z.enum(["upsert", "delete"]),
  payload: z.record(z.string(), z.unknown()),
  updatedAt: z.string().optional(),
}).strict();

/** Một dòng đã gộp (gói tĩnh + bản sửa của quản trị) hiển thị trong bảng Admin ("deleted" = đã xoá mềm, chỉ hiện ở bảng Admin để khôi phục). */
export const zhPackItemSchema = z.object({
  id: z.number().int().nonnegative(),
  source: z.enum(["base", "edited", "added", "deleted"]),
  payload: zhPackPayloadSchema,
}).strict();

/** Kiểu TypeScript suy ra từ schema. */
export type ZhPackVocabPayload = z.output<typeof zhPackVocabPayloadSchema>;
export type ZhPackGrammarPayload = z.output<typeof zhPackGrammarPayloadSchema>;
export type ZhPackPayload = z.output<typeof zhPackPayloadSchema>;
export type ZhPackEditRow = z.output<typeof zhPackEditRowSchema>;
export type ZhPackItem = z.output<typeof zhPackItemSchema>;
