/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-settings/db.ts
 * @purpose Gọi đúng MỘT report.site_settings qua core/db/read-view. Không gì khác.
 * @exports Row, query
 * @reuses core/db/read-view
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ key: z.string(), value: z.unknown(), updated_at: z.union([z.date(), z.string()]), updated_by: z.string() });

/** Một dòng của report.site_settings. */
export type Row = z.output<typeof row>;

/** Đọc report.site_settings. */
export function query(tx: Tx): Promise<Row[]> {
  return readView(tx, "select key, value, updated_at, updated_by from report.site_settings limit 500", [], row);
}
