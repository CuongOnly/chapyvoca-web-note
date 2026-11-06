/**
 * @file 05-source/backend/server/src/modules/sessions/start-session/db.ts
 * @purpose Gọi đúng MỘT api.start_session qua core/db/call-function. Không gì khác.
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Gọi api.start_session. */
export function query(tx: Tx, input: { readonly classId: string; readonly subject: string; readonly clientKey?: string | undefined }): Promise<string> {
  return callFunction(tx, "select api.start_session($1, $2, $3) as v", [input.classId, input.subject, input.clientKey ?? null], z.uuid());
}
