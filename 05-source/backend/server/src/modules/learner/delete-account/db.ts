/**
 * @file 05-source/backend/server/src/modules/learner/delete-account/db.ts
 * @purpose Gọi đúng một api.learner_delete_account qua core/db/call-function
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12
 * @change openspec/changes/add-learner-privacy-rights
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Xoá toàn bộ dữ liệu học viên hiện tại trong schema app. */
export async function query(tx: Tx): Promise<void> {
  await callFunction(tx, "select api.learner_delete_account() as v", [], z.unknown());
}
