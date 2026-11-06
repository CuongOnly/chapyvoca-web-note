/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-audit/db.ts
 * @purpose Gọi đúng MỘT report.admin_audit qua core/db/read-view. Không gì khác.
 * @exports Row, query
 * @reuses core/db/read-view
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ id: z.union([z.string(), z.number()]).transform(String), actor: z.string(), action: z.string(), target: z.string(), at: z.union([z.date(), z.string()]) });

/** Một dòng của report.admin_audit. */
export type Row = z.output<typeof row>;

/** Đọc report.admin_audit. */
export function query(tx: Tx): Promise<Row[]> {
  return readView(tx, "select id, actor, action, target, at from report.admin_audit limit 200", [], row);
}
