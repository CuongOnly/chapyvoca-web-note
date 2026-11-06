/**
 * @file 05-source/backend/server/src/modules/admin/get-messages/db.ts
 * @purpose Gọi đúng MỘT report.i18n_messages qua core/db/read-view. Không gì khác.
 * @exports Row, query
 * @reuses core/db/read-view
 * @standards SQL-09, CC-12
 * @change openspec/changes/add-translation-manager
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ key: z.string(), source: z.enum(["code", "content"]), vi: z.string(), en: z.string(), status: z.enum(["active", "obsolete"]) });

/** Một khoá của danh mục. */
export type Row = z.output<typeof row>;

/** Đọc toàn bộ danh mục (≤ 5000 khoá). */
export function query(tx: Tx): Promise<Row[]> {
  return readView(tx, "select key, source, vi, en, status from report.i18n_messages limit 5000", [], row);
}
