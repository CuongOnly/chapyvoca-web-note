/**
 * @file 05-source/backend/server/src/modules/public/get-i18n/db.ts
 * @purpose Gọi đúng MỘT report.i18n_published qua core/db/read-view. Không gì khác.
 * @exports Row, query
 * @reuses core/db/read-view
 * @standards SQL-09, CC-12
 * @change openspec/changes/add-translation-manager
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ key: z.string(), en: z.string() });

/** Một bản dịch đã xuất bản. */
export type Row = z.output<typeof row>;

/** Đọc bản dịch đã xuất bản. */
export function query(tx: Tx): Promise<Row[]> {
  return readView(tx, "select key, en from report.i18n_published limit 5000", [], row);
}
