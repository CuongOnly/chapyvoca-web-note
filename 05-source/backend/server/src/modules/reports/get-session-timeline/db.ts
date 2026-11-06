/**
 * @file 05-source/backend/server/src/modules/reports/get-session-timeline/db.ts
 * @purpose Gọi đúng MỘT report.session_timeline qua core/db/read-view. Không gì khác.
 * @exports Row, query
 * @reuses core/db/read-view
 * @standards SQL-09, CC-12 (exactly one api.* / report.* call)
 * @change openspec/changes/server-core
 */
import { eventPayloadSchema } from "@classplay/schemas";
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({ occurred_at: z.union([z.date(), z.string()]), device_id: z.string(), seq: z.union([z.string(), z.number()]).transform(Number), type: z.string(), payload: eventPayloadSchema });

/** Một dòng của report.session_timeline. */
export type Row = z.output<typeof row>;

/** Đọc report.session_timeline. */
export function query(tx: Tx, input: { readonly sessionId: string }): Promise<Row[]> {
  return readView(tx, "select occurred_at, device_id, seq, type, payload from report.session_timeline where session_id = $1 limit 1000", [input.sessionId], row);
}
