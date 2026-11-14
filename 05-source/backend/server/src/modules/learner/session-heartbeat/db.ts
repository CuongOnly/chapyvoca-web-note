/**
 * @file 05-source/backend/server/src/modules/learner/session-heartbeat/db.ts
 * @purpose Gọi api.session_log_seen
 * @exports query
 * @reuses core/db/read-view | call-function
 * @standards SQL-07
 * @change openspec/changes/add-admin-activity
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Cập nhật lần hoạt động cuối. */
export async function query(tx: Tx, sessionId: string): Promise<void> {
  await callFunction(tx, "select api.session_log_seen($1) as v", [sessionId], z.unknown());
}
