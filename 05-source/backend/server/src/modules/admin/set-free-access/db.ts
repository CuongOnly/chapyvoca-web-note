/**
 * @file 05-source/backend/server/src/modules/admin/set-free-access/db.ts
 * @purpose Gọi api.set_free_access(user, on, reason)
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL (chỉ api.*), ADR-0006
 * @change openspec/changes/add-paywall
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Bật/tắt; trả trạng thái mới. */
export function query(tx: Tx, user: string, on: boolean, reason: string): Promise<boolean> {
  return callFunction(tx, "select api.set_free_access($1, $2, $3) as v", [user, on, reason], z.boolean());
}
