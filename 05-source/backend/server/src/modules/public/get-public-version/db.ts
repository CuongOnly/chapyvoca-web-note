/**
 * @file 05-source/backend/server/src/modules/public/get-public-version/db.ts
 * @purpose Gọi đúng MỘT report.public_version qua core/db/read-view. Không gì khác.
 * @exports Row, query
 * @reuses core/db/read-view
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/add-admin-console
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ settings_version: z.union([z.string(), z.number()]).transform(Number), i18n_version: z.union([z.string(), z.number()]).transform(Number) });

/** Một dòng của report.public_version. */
export type Row = z.output<typeof row>;

/** Đọc report.public_version. */
export function query(tx: Tx): Promise<Row[]> {
  return readView(tx, "select settings_version, i18n_version from report.public_version limit 1", [], row);
}
