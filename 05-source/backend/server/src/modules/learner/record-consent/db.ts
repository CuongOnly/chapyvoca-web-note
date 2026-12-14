/**
 * @file 05-source/backend/server/src/modules/learner/record-consent/db.ts
 * @purpose Gọi đúng một api.learner_record_consent qua core/db/call-function
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12
 * @change openspec/changes/add-learner-privacy-rights
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Ghi bằng chứng đồng ý xử lý dữ liệu. */
export async function query(tx: Tx, purpose: "account" | "support", policyVersion: string): Promise<void> {
  await callFunction(tx, "select api.learner_record_consent($1, $2) as v", [purpose, policyVersion], z.unknown());
}
