/**
 * @file 05-source/backend/server/src/modules/public/get-league/db.ts
 * @purpose Đọc report.league có lọc cấp / bạn là ai (tham số; sắp xếp ở service)
 * @exports query, Row
 * @reuses core/db/read-view
 * @standards SQL-06, SQL-07
 * @change openspec/changes/add-learner-league
 */
import { LEARNER_LEVELS, LEARNER_PERSONAS } from "@classplay/schemas";
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({
  name: z.string().nullable(), hsk_level: z.enum(LEARNER_LEVELS), persona: z.enum(LEARNER_PERSONAS),
  week_xp: z.number().int(), total_xp: z.number().int(), sections: z.number().int(), is_me: z.boolean(),
});

/** Một dòng view. */
export type Row = z.output<typeof row>;

/** Mọi học viên khớp bộ lọc (tối đa 5000 — đủ cho giai đoạn đầu; xem follow-up). */
export function query(tx: Tx, f: { readonly level?: string | undefined; readonly persona?: string | undefined }): Promise<Row[]> {
  return readView(tx, "select name, hsk_level, persona, week_xp, total_xp, sections, is_me from report.league where ($1::text is null or hsk_level = $1) and ($2::text is null or persona = $2) limit 5000", [f.level ?? null, f.persona ?? null], row);
}
