/**
 * @file 05-source/backend/server/src/modules/reports/get-team-totals/db.ts
 * @purpose Gọi đúng MỘT report.team_totals qua core/db/read-view. Không gì khác.
 * @exports Row, query
 * @reuses core/db/read-view
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ team_id: z.string(), team_name: z.string(), points: z.number() });

/** Một dòng của report.team_totals. */
export type Row = z.output<typeof row>;

/** Đọc report.team_totals. */
export function query(tx: Tx, input: { readonly sessionId: string }): Promise<Row[]> {
  return readView(tx, "select team_id, team_name, points from report.team_totals where session_id = $1 limit 100", [input.sessionId], row);
}
