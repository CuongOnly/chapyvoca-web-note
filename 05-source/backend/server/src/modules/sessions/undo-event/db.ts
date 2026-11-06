/**
 * @file 05-source/backend/server/src/modules/sessions/undo-event/db.ts
 * @purpose Gọi đúng MỘT api.undo_event qua core/db/call-function. Không gì khác.
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Gọi api.undo_event. */
export function query(tx: Tx, input: { readonly sessionId: string; readonly deviceId: string; readonly seq: number; readonly reason: string }): Promise<string> {
  return callFunction(tx, "select api.undo_event($1, $2, $3, $4) as v", [input.sessionId, input.deviceId, input.seq, input.reason], z.union([z.string(), z.number()]).transform(String));
}
