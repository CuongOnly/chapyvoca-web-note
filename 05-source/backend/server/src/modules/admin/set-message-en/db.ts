/**
 * @file 05-source/backend/server/src/modules/admin/set-message-en/db.ts
 * @purpose Gọi đúng MỘT api.set_message_en qua core/db/call-function. Không gì khác.
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12
 * @change openspec/changes/add-translation-manager
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Đặt tiếng Anh. */
export async function query(tx: Tx, input: { readonly key: string; readonly en: string }): Promise<void> {
  await callFunction(tx, "select api.set_message_en($1, $2) as v", [input.key, input.en], z.unknown());
}
