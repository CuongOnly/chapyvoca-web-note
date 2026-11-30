/**
 * @file 05-source/backend/server/src/modules/admin/admin-set-plan-discount/db.ts
 * @purpose Gọi api.admin_set_plan_discount
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-07
 * @change openspec/changes/admin-configure-plan-discounts
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Giá mới (đồng). */
export function query(tx: Tx, code: string, percent: number): Promise<number> {
  return callFunction(tx, "select api.admin_set_plan_discount($1, $2) as v", [code, percent], z.coerce.number().int().positive());
}
