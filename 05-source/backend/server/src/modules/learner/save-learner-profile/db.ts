/**
 * @file 05-source/backend/server/src/modules/learner/save-learner-profile/db.ts
 * @purpose Gọi api.learner_save_profile
 * @exports query
 * @reuses core/db/call-function
 * @standards ADR-0006, SQL-07 (tham số, không ghép chuỗi)
 * @change openspec/changes/add-google-sign-in
 */
import type { LearnerProfile } from "@classplay/schemas";
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Ghi hồ sơ. */
export async function query(tx: Tx, p: LearnerProfile): Promise<void> {
  await callFunction(tx, "select api.learner_save_profile($1, $2, $3, $4, $5, $6) as v", [p.displayName, p.hskLevel, p.persona, p.goal, p.dailyMinutes, p.hideName], z.unknown());
}
