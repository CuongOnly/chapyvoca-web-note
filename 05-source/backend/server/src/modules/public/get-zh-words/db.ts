/**
 * @file 05-source/backend/server/src/modules/public/get-zh-words/db.ts
 * @purpose Đọc report.zh_words (từ admin thêm) — SQL hằng, đọc theo trang khoá (zh > khoá cuối, order by zh, ≤ 5000 dòng/lần — giới hạn an toàn của readView) cho tới hết hoặc tới ZH_WORD_MAX
 * @exports query, Row
 * @reuses core/db/read-view, @classplay/schemas (ZH_WORD_MAX)
 * @standards SQL-09, ALG (keyset pagination, không offset), ADR-0006
 * @change openspec/changes/zh-learning-plus
 */
import { ZH_WORD_MAX } from "@classplay/schemas";
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ zh: z.string(), pinyin: z.string(), meaning: z.string(), word_type: z.string(), han_viet: z.string() });
const PAGE = 5000;

/** Một dòng view. */
export type Row = z.output<typeof row>;

/** Mọi từ (tối đa ZH_WORD_MAX), sắp theo chữ Hán. */
export async function query(tx: Tx): Promise<Row[]> {
  const out: Row[] = [];
  let after = "";
  for (;;) {
    const page = await readView(tx, "select zh, pinyin, meaning, word_type, han_viet from report.zh_words where zh > $1 order by zh limit 5000", [after], row);
    out.push(...page);
    const last = page.at(-1);
    if (page.length < PAGE || !last || out.length >= ZH_WORD_MAX) return out.slice(0, ZH_WORD_MAX);
    after = last.zh;
  }
}
