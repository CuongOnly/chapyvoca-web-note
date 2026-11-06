/**
 * @file 05-source/backend/server/src/modules/admin/admin-create-teacher/db.ts
 * @purpose Gọi đúng MỘT api.admin_register_teacher (kiểm admin + trường, ghi nhật ký bằng ID — không email). Không gì khác.
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12, SEC-02
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Ghi nhận giáo viên vừa tạo. */
export async function query(tx: Tx, input: { readonly schoolId: string; readonly userId: string }): Promise<void> {
  await callFunction(tx, "select api.admin_register_teacher($1::uuid, $2) as v", [input.schoolId, input.userId], z.unknown());
}
