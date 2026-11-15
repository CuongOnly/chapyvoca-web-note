/**
 * @file 05-source/backend/server/src/modules/admin/import-words-apply/db.ts
 * @purpose Gọi đúng MỘT api.apply_word_import qua core/db/call-function. Không gì khác.
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12
 * @change openspec/changes/add-dictionary-excel
 */
import type { ZhWordInput } from "@classplay/schemas";
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Áp các dòng đã kiểm trong một giao dịch; trả số dòng thật sự ghi. */
export function query(tx: Tx, rows: readonly ZhWordInput[]): Promise<number> {
  return callFunction(tx, "select api.apply_word_import($1::jsonb) as v", [JSON.stringify(rows)], z.number().int());
}
