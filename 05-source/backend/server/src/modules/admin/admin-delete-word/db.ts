/**
 * @file 05-source/backend/server/src/modules/admin/admin-delete-word/db.ts
 * @purpose Ghi cho `admin-delete-word` qua api.* (SQL hằng, tham số bind)
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-05, SQL-09, ADR-0006
 * @change openspec/changes/zh-learning-plus
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Gọi hàm api. */
export async function query(tx: Tx, input: { readonly zh: string }): Promise<void> {
  await callFunction(tx, "select api.admin_delete_word($1) as v", [input.zh], z.unknown());
}
