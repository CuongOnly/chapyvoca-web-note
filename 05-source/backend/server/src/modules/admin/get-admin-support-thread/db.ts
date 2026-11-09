/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-support-thread/db.ts
 * @purpose Gọi api.admin_support_mark_read
 * @exports markRead
 * @reuses core/db/call-function
 * @standards SQL-07
 * @change openspec/changes/add-chapy-assistant
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Gọi api.admin_support_mark_read. */
export async function markRead(tx: Tx, id: string): Promise<void> {
  await callFunction(tx, "select api.admin_support_mark_read($1::uuid) as v", [id], z.unknown());
}
