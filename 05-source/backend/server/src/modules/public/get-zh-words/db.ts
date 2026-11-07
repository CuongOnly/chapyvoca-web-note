/**
 * @file 05-source/backend/server/src/modules/public/get-zh-words/db.ts
 * @purpose Đọc report.zh_words (từ admin thêm) — SQL hằng, có limit
 * @exports query, Row
 * @reuses core/db/read-view
 * @standards SQL-09, ADR-0006
 * @change openspec/changes/zh-learning-plus
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ zh: z.string(), pinyin: z.string(), meaning: z.string(), word_type: z.string(), han_viet: z.string() });

/** Một dòng view. */
export type Row = z.output<typeof row>;

/** Mọi từ (tối đa 5000). */
export function query(tx: Tx): Promise<Row[]> {
  return readView(tx, "select zh, pinyin, meaning, word_type, han_viet from report.zh_words limit 5000", [], row);
}
