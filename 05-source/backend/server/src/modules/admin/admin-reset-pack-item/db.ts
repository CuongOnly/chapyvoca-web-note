/**
 * @file 05-source/backend/server/src/modules/admin/admin-reset-pack-item/db.ts
 * @purpose Gọi api.admin_reset_pack_edit để khôi phục 1 mục về bản gốc
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-07, SEC-04
 * @change openspec/changes/add-admin-hsk-cms
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Xoá bản ghi đè của 1 mục. */
export async function query(tx: Tx, packKey: string, itemId: number): Promise<void> {
  await callFunction(tx, "select api.admin_reset_pack_edit($1, $2) as v", [packKey, itemId], z.unknown());
}
