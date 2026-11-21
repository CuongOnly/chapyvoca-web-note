/**
 * @file 05-source/backend/server/src/modules/admin/import-pack-apply/db.ts
 * @purpose Đọc bản sửa hiện có và gọi api.admin_apply_pack_edits trong một giao dịch
 * @exports listEdits, applyEdits
 * @reuses core/db/call-function, core/db/read-view
 * @standards SQL-07, SEC-04
 * @change openspec/changes/add-admin-hsk-cms
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({
  item_id: z.number().int().nonnegative(),
  op: z.enum(["upsert", "delete"]),
  payload: z.record(z.string(), z.unknown()),
});

/** Đọc các bản sửa hiện có của một gói. */
export function listEdits(tx: Tx, packKey: string) {
  return readView(tx, "select item_id, op, payload from report.zh_pack_edits where pack_key = $1 order by item_id limit 5000", [packKey], row);
}

/** Áp hàng loạt dòng hợp lệ vào DB. */
export function applyEdits(tx: Tx, packKey: string, rows: readonly unknown[]): Promise<number> {
  return callFunction(tx, "select api.admin_apply_pack_edits($1, $2::jsonb) as v", [packKey, JSON.stringify(rows)], z.number().int());
}
