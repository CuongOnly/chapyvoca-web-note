/**
 * @file 05-source/backend/server/src/modules/admin/admin-set-help-article/db.ts
 * @purpose Gọi api.admin_set_help_article
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-07
 * @change openspec/changes/add-chapy-assistant
 */
import type { HelpArticle } from "@classplay/schemas";
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Gọi api.admin_set_help_article. */
export function query(tx: Tx, a: HelpArticle): Promise<string> {
  return callFunction(tx, "select api.admin_set_help_article($1::uuid, $2, $3, $4) as v", [a.id, a.title, a.body, a.published], z.string());
}
