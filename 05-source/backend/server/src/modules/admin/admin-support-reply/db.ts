/**
 * @file 05-source/backend/server/src/modules/admin/admin-support-reply/db.ts
 * @purpose Gọi api.admin_support_reply
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-07
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Gọi api.admin_support_reply. */
export async function query(tx: Tx, id: string, body: string): Promise<void> {
  await callFunction(tx, "select api.admin_support_reply($1::uuid, $2) as v", [id, body], z.unknown());
}
