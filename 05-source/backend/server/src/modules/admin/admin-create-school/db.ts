/**
 * @file 05-source/backend/server/src/modules/admin/admin-create-school/db.ts
 * @purpose Gọi đúng MỘT api.admin_create_school qua core/db/call-function. Không gì khác.
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Gọi api.admin_create_school. */
export async function query(tx: Tx, input: { readonly name: string }): Promise<string> {
  return callFunction(tx, "select api.admin_create_school($1) as v", [input.name], z.uuid());
}
