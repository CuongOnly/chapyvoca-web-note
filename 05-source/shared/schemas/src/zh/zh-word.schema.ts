/**
 * @file 05-source/shared/schemas/src/zh/zh-word.schema.ts
 * @purpose Một từ tiếng Trung do quản trị thêm vào từ điển tra từ (dùng chung admin ↔ server ↔ web): chữ Hán 1–12 chữ, pinyin, nghĩa, loại từ, Hán Việt — strict + giới hạn độ dài (khớp CHECK của bảng app.zh_words)
 * @exports zhWordSchema, zhWordListSchema, ZhWordInput, ZH_WORD_MAX
 * @reuses zod
 * @standards SEC-24, SQL-06 (khớp ràng buộc DB), ADR-0015
 * @change openspec/changes/zh-learning-plus
 */
import { z } from "zod";

/** Số từ tối đa trả về một lần. */
export const ZH_WORD_MAX = 30_000; // danh sách còn thiếu ~22 900 mục (add-dictionary-excel)

/** Một từ do admin thêm. */
export const zhWordSchema = z.object({
  zh: z.string().regex(/^[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]{1,12}$/),
  pinyin: z.string().trim().min(1).max(120),
  meaning: z.string().trim().min(1).max(600),
  wordType: z.string().trim().max(60),
  hanViet: z.string().trim().max(120),
}).strict();

/** Danh sách từ (bản sao offline). */
export const zhWordListSchema = z.array(zhWordSchema).max(ZH_WORD_MAX);

/** Kiểu đã kiểm. */
export type ZhWordInput = z.output<typeof zhWordSchema>;
