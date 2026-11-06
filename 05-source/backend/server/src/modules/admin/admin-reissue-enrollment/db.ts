/**
 * @file 05-source/backend/server/src/modules/admin/admin-reissue-enrollment/db.ts
 * @purpose Gọi đúng MỘT api.admin_log (ghi nhật ký cấp lại mã). Không gì khác.
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Ghi nhật ký quản trị. */
export async function query(tx: Tx, input: { readonly target: string }): Promise<void> {
  await callFunction(tx, "select api.admin_log($1, $2) as v", ["teacher.enrollment", input.target], z.unknown());
}
