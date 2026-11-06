/**
 * @file 05-source/backend/server/src/modules/sessions/sync-events/db.ts
 * @purpose Gọi đúng MỘT api.sync_events qua core/db/call-function. Không gì khác.
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Gọi api.sync_events. */
export function query(tx: Tx, input: { readonly sessionId: string; readonly deviceId: string; readonly events: readonly unknown[] }): Promise<number> {
  return callFunction(tx, "select api.sync_events($1, $2, $3::jsonb) as v", [input.sessionId, input.deviceId, JSON.stringify(input.events)], z.number().int());
}
