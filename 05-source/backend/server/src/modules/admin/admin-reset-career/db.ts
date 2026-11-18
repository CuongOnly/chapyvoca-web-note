/**
 * @file 05-source/backend/server/src/modules/admin/admin-reset-career/db.ts
 * @purpose Gọi api.admin_reset_career (bỏ bản sửa → gói gốc)
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-07
 * @change openspec/changes/add-career-content
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Bỏ bản sửa một nghề. */
export async function query(tx: Tx, id: string): Promise<void> {
  await callFunction(tx, "select api.admin_reset_career($1) as v", [id], z.unknown());
}
