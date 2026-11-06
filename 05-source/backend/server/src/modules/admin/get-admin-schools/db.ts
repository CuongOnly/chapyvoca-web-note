/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-schools/db.ts
 * @purpose Gọi đúng MỘT report.admin_schools qua core/db/read-view. Không gì khác.
 * @exports Row, query
 * @reuses core/db/read-view
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ school_id: z.string(), name: z.string() });

/** Một dòng của report.admin_schools. */
export type Row = z.output<typeof row>;

/** Đọc report.admin_schools. */
export function query(tx: Tx): Promise<Row[]> {
  return readView(tx, "select school_id, name from report.admin_schools limit 1000", [], row);
}
