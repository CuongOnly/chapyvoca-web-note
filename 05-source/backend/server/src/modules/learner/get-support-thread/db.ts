/**
 * @file 05-source/backend/server/src/modules/learner/get-support-thread/db.ts
 * @purpose Gọi api.support_mark_read
 * @exports markRead
 * @reuses core/db/call-function
 * @standards SQL-07
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Đánh dấu đã đọc. */
export async function markRead(tx: Tx, id: string): Promise<void> {
  await callFunction(tx, "select api.support_mark_read($1::uuid) as v", [id], z.unknown());
}
