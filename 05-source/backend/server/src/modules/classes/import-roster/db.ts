/**
 * @file 05-source/backend/server/src/modules/classes/import-roster/db.ts
 * @purpose Gọi đúng MỘT api.import_roster qua core/db/call-function. Không gì khác.
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Gọi api.import_roster. */
export function query(tx: Tx, input: { readonly classId: string; readonly rows: readonly unknown[] }): Promise<number> {
  return callFunction(tx, "select api.import_roster($1, $2::jsonb) as v", [input.classId, JSON.stringify(input.rows)], z.number().int());
}
