/**
 * @file 05-source/backend/server/src/modules/sessions/award-points/db.ts
 * @purpose Gọi đúng MỘT api.award_points qua core/db/call-function. Không gì khác.
 * @exports query
 * @reuses core/db/call-function
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { callFunction } from "../../../core/db/call-function";
import type { Tx } from "../../../core/db/with-request";

/** Gọi api.award_points. */
export function query(tx: Tx, input: { readonly sessionId: string; readonly teamId: string | null; readonly studentId: string | null; readonly questionId: string; readonly points: number; readonly role: string }): Promise<string> {
  return callFunction(tx, "select api.award_points($1, $2, $3, $4, $5, $6) as v", [input.sessionId, input.teamId, input.studentId, input.questionId, input.points, input.role], z.union([z.string(), z.number()]).transform(String));
}
