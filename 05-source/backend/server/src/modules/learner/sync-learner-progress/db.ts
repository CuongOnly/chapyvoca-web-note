/**
 * @file 05-source/backend/server/src/modules/learner/sync-learner-progress/db.ts
 * @purpose Gọi api.learner_save_progress (lô JSON, tham số — không ghép chuỗi)
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-07
 * @change openspec/changes/add-progress-sync
 */
import type { ProgressSyncRow } from "@classplay/schemas";
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Số dòng đã ghi. */
export function query(tx: Tx, rows: readonly ProgressSyncRow[]): Promise<number> {
  return callFunction(tx, "select api.learner_save_progress($1::jsonb) as v", [JSON.stringify(rows)], z.coerce.number().int().min(0));
}
