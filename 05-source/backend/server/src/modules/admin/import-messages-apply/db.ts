/**
 * @file 05-source/backend/server/src/modules/admin/import-messages-apply/db.ts
 * @purpose Gọi đúng MỘT api.apply_message_import qua core/db/call-function. Không gì khác.
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12
 * @change openspec/changes/add-translation-manager
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Áp các dòng đã kiểm trong một giao dịch. */
export function query(tx: Tx, rows: readonly { readonly key: string; readonly en: string }[]): Promise<number> {
  return callFunction(tx, "select api.apply_message_import($1::jsonb) as v", [JSON.stringify(rows)], z.number().int());
}
