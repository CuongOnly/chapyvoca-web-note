/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-pack-items/db.ts
 * @purpose Đọc report.zh_pack_edits theo pack_key cho trang quản trị nội dung HSK
 * @exports query
 * @reuses core/db/read-view
 * @standards SQL-09, CC-01
 * @change openspec/changes/add-admin-hsk-cms
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({
  item_id: z.number().int().nonnegative(),
  op: z.enum(["upsert", "delete"]),
  payload: z.record(z.string(), z.unknown()),
});

/** Đọc các bản sửa của một gói. */
export function query(tx: Tx, packKey: string) {
  return readView(tx, "select item_id, op, payload from report.zh_pack_edits where pack_key = $1 order by item_id limit 5000", [packKey], row);
}
