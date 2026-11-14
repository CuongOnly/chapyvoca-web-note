/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-sessions/db.ts
 * @purpose Đọc report.admin_sessions (mới bắt đầu trước, tối đa 300)
 * @exports query
 * @reuses core/db/read-view | call-function
 * @standards SQL-06
 * @change openspec/changes/add-admin-activity
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({
  id: z.coerce.number().int(), name: z.string(), role: z.enum(["learner", "teacher", "school_admin", "platform_admin"]), method: z.enum(["google", "password", "other"]),
  started_at: z.coerce.date(), ended_at: z.coerce.date().nullable(), last_seen_at: z.coerce.date(), seconds: z.coerce.number().int(), state: z.enum(["online", "idle", "signout"]),
});

/** Lịch sử phiên. */
export function query(tx: Tx): Promise<z.output<typeof row>[]> {
  return readView(tx, "select id, name, role, method, started_at, ended_at, last_seen_at, seconds, state from report.admin_sessions order by started_at desc limit 300", [], row);
}
