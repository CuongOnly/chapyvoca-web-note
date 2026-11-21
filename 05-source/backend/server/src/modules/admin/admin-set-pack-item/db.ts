/**
 * @file 05-source/backend/server/src/modules/admin/admin-set-pack-item/db.ts
 * @purpose Gọi api.admin_set_pack_edit và đọc danh sách id hiện có khi cần cấp mã mới
 * @exports saveEdit, listEditIds
 * @reuses core/db/call-function, core/db/read-view
 * @standards SQL-07, SEC-04
 * @change openspec/changes/add-admin-hsk-cms
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const idRow = z.object({ item_id: z.number().int().nonnegative() });

/** Đọc các item_id đã có bản sửa trong gói. */
export function listEditIds(tx: Tx, packKey: string): Promise<{ item_id: number }[]> {
  return readView(tx, "select item_id from report.zh_pack_edits where pack_key = $1 limit 5000", [packKey], idRow);
}

/** Ghi 1 bản sửa hoặc xoá mềm. */
export async function saveEdit(tx: Tx, input: { readonly packKey: string; readonly itemId: number; readonly op: "upsert" | "delete"; readonly payload: Record<string, unknown> }): Promise<void> {
  await callFunction(tx, "select api.admin_set_pack_edit($1, $2, $3, $4::jsonb) as v", [input.packKey, input.itemId, input.op, JSON.stringify(input.payload)], z.unknown());
}
