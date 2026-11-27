/**
 * @file 05-source/backend/server/src/modules/learner/keep-level/db.ts
 * @purpose Gọi api.learner_keep_level (dải id do máy chủ đọc từ manifest)
 * @exports query
 * @reuses core/db/call-function, core/zh/level-ranges (LevelRange)
 * @standards SQL-07 (tham số, không ghép chuỗi)
 * @change openspec/changes/add-kept-levels
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";
import type { LevelRange } from "../../../core/zh/level-ranges";

/** true = cấp đã được giữ (mới hoặc từ trước). */
export function query(tx: Tx, level: string, ranges: readonly LevelRange[]): Promise<boolean> {
  return callFunction(tx, "select api.learner_keep_level($1, $2::jsonb) as v", [level, JSON.stringify(ranges)], z.boolean());
}
