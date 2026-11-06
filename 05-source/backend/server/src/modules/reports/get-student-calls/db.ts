/**
 * @file 05-source/backend/server/src/modules/reports/get-student-calls/db.ts
 * @purpose Gọi đúng MỘT report.student_calls qua core/db/read-view. Không gì khác.
 * @exports Row, query
 * @reuses core/db/read-view
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ student_id: z.string(), display_name: z.string(), times_called: z.number(), last_called_at: z.union([z.date(), z.string(), z.null()]) });

/** Một dòng của report.student_calls. */
export type Row = z.output<typeof row>;

/** Đọc report.student_calls. */
export function query(tx: Tx, input: { readonly classId: string }): Promise<Row[]> {
  return readView(tx, "select student_id, display_name, times_called, last_called_at from report.student_calls where class_id = $1 limit 100", [input.classId], row);
}
