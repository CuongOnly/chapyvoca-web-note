/**
 * @file 05-source/backend/server/src/modules/learner/get-learner-profile/db.ts
 * @purpose Đọc report.learner_profile (RLS: chỉ dòng của chính chủ)
 * @exports query, Row
 * @reuses core/db/read-view
 * @standards ADR-0006, SQL-06
 * @change openspec/changes/add-google-sign-in
 */
import { LEARNER_GOALS, LEARNER_LEVELS, LEARNER_PERSONAS } from "@classplay/schemas";
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({
  display_name: z.string(), hsk_level: z.enum(LEARNER_LEVELS), persona: z.enum(LEARNER_PERSONAS), goal: z.enum(LEARNER_GOALS),
  daily_minutes: z.number().int(), hide_name: z.boolean(),
});

/** Một dòng view. */
export type Row = z.output<typeof row>;

/** Hồ sơ của chính chủ hoặc null. */
export async function query(tx: Tx): Promise<Row | null> {
  const rows = await readView(tx, "select display_name, hsk_level, persona, goal, daily_minutes, hide_name from report.learner_profile limit 1", [], row);
  return rows.at(0) ?? null;
}
