/**
 * @file 05-source/backend/server/src/modules/admin/admin-set-word/db.ts
 * @purpose Ghi cho `admin-set-word` qua api.* (SQL hằng, tham số bind)
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-05, SQL-09, ADR-0006
 * @change openspec/changes/zh-learning-plus
 */
import type { ZhWordInput } from "@classplay/schemas";
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Gọi hàm api. */
export async function query(tx: Tx, input: ZhWordInput): Promise<void> {
  await callFunction(tx, "select api.admin_set_word($1, $2, $3, $4, $5) as v", [input.zh, input.pinyin, input.meaning, input.wordType, input.hanViet], z.unknown());
}
