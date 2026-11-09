/**
 * @file 05-source/backend/server/src/modules/learner/complete-section/db.ts
 * @purpose Gọi api.learner_complete_section
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-07
 * @change openspec/changes/add-learner-league
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** true = lần đầu hoàn thành. */
export function query(tx: Tx, level: string, topic: string): Promise<boolean> {
  return callFunction(tx, "select api.learner_complete_section($1, $2) as v", [level, topic], z.boolean());
}
