/**
 * @file 05-source/backend/server/src/modules/admin/import-career-apply/db.ts
 * @purpose Gọi api.admin_set_career (lưu bản sửa một nghề)
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-07
 * @change openspec/changes/add-career-content
 */
import type { CareerDoc } from "@classplay/schemas";
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Lưu một nghề. */
export async function query(tx: Tx, doc: CareerDoc): Promise<void> {
  await callFunction(tx, "select api.admin_set_career($1, $2::jsonb, $3::jsonb) as v", [doc.meta.id, JSON.stringify(doc.meta), JSON.stringify(doc.pack)], z.unknown());
}
