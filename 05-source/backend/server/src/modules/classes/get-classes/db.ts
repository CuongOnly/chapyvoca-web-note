/**
 * @file 05-source/backend/server/src/modules/classes/get-classes/db.ts
 * @purpose Gọi đúng MỘT report.classes qua core/db/read-view. Không gì khác.
 * @exports Row, query
 * @reuses core/db/read-view
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/server-core
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ class_id: z.string(), name: z.string(), grade_band: z.string(), student_count: z.number() });

/** Một dòng của report.classes. */
export type Row = z.output<typeof row>;

/** Đọc report.classes. */
export function query(tx: Tx): Promise<Row[]> {
  return readView(tx, "select class_id, name, grade_band, student_count from report.classes limit 200", [], row);
}
