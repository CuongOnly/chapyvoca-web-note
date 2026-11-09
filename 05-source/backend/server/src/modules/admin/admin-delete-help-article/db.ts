/**
 * @file 05-source/backend/server/src/modules/admin/admin-delete-help-article/db.ts
 * @purpose Gọi api.admin_delete_help_article
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-07
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Gọi api.admin_delete_help_article. */
export async function query(tx: Tx, id: string): Promise<void> {
  await callFunction(tx, "select api.admin_delete_help_article($1::uuid) as v", [id], z.unknown());
}
