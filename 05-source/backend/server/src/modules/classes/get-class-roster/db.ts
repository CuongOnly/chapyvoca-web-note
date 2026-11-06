/**
 * @file 05-source/backend/server/src/modules/classes/get-class-roster/db.ts
 * @purpose Gọi đúng MỘT report.class_roster qua core/db/read-view. Không gì khác.
 * @exports Row, query
 * @reuses core/db/read-view
 * @standards SQL-09, CC-12
 * @change openspec/changes/sync-v1
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ student_id: z.string(), external_code: z.string(), team_id: z.string().nullable(), team_name: z.string().nullable() });

/** Một học sinh của lớp. */
export type Row = z.output<typeof row>;

/** Đọc danh sách lớp (≤ 100). */
export function query(tx: Tx, input: { readonly classId: string }): Promise<Row[]> {
  return readView(tx, "select student_id, external_code, team_id, team_name from report.class_roster where class_id = $1 limit 200", [input.classId], row);
}
