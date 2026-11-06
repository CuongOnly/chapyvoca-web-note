/**
 * @file 05-source/backend/server/src/modules/classes/create-class/db.ts
 * @purpose Gọi đúng MỘT api.create_class qua core/db/call-function. Không gì khác.
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Gọi api.create_class. */
export function query(tx: Tx, input: { readonly name: string; readonly gradeBand: string; readonly clientKey?: string | undefined }): Promise<string> {
  return callFunction(tx, "select api.create_class($1, $2, $3) as v", [input.name, input.gradeBand, input.clientKey ?? null], z.uuid());
}
