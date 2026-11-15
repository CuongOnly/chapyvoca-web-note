/**
 * @file 05-source/shared/schemas/src/zh/zh-gaps.schema.ts
 * @purpose Hình dạng tệp "Từ còn thiếu" của trang quản trị (dựng lúc build từ gói tiếng Trung): mỗi hàng [chữ Hán, pinyin, Hán Việt, loại từ, nghĩa, tần suất, chỉ số câu ví dụ] + danh sách câu ví dụ [chữ Hán, nghĩa] (lưu một lần); giới hạn độ dài/số hàng — tệp hỏng không làm treo trang
 * @exports zhGapsSchema, ZhGaps, ZhGapRow
 * @reuses zod
 * @standards SEC-24 (dữ liệu là DATA, strict, có trần), TS-02, ADR-0015
 * @change openspec/changes/add-dictionary-gaps
 */
import { z } from "zod";

const MAX_ROWS = 60_000;
const WORD = 12;
const SHORT = 120;
const TYPE = 60;
const MID = 600;
const s = (n: number) => z.string().max(n);

/** Một mục còn thiếu. */
const row = z.tuple([s(WORD).min(1), s(SHORT), s(SHORT), s(TYPE), s(MID), z.number().int().nonnegative(), z.number().int().nonnegative()]);

/** Tệp zh-gaps.json. */
export const zhGapsSchema = z.object({ v: z.literal(1), kind: z.literal("zh-gaps"), rows: z.array(row).max(MAX_ROWS), examples: z.array(z.tuple([s(MID), s(MID)])).max(MAX_ROWS) }).strict();
/** Tệp đã kiểm. */
export type ZhGaps = z.output<typeof zhGapsSchema>;
/** Một hàng đã kiểm. */
export type ZhGapRow = ZhGaps["rows"][number];
