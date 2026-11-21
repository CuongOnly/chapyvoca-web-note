/**
 * @file 05-source/backend/server/src/modules/public/get-zh-pack-edits/db.ts
 * @purpose Đọc đúng MỘT view report.zh_pack_edits theo pack_key qua core/db/read-view
 * @exports query, EditRow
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
  updated_at: z.union([z.date(), z.string()]),
});

/** Một dòng đọc từ report.zh_pack_edits. */
export type EditRow = z.output<typeof row>;

/** Đọc mọi bản ghi đè của một gói. */
export function query(tx: Tx, packKey: string): Promise<EditRow[]> {
  return readView(tx, "select item_id, op, payload, updated_at from report.zh_pack_edits where pack_key = $1 order by item_id limit 5000", [packKey], row);
}
