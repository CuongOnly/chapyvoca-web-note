/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-activity-stats/db.ts
 * @purpose Đọc report.admin_activity_stats
 * @exports query
 * @reuses core/db/read-view | call-function
 * @standards SQL-06
 * @change openspec/changes/add-admin-activity
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const n = z.coerce.number().int();
const row = z.object({ online: n, users: n, learners: n, new_today: n, new_7d: n, sessions_today: n });

/** Một dòng số liệu (null khi không phải quản trị). */
export async function query(tx: Tx): Promise<z.output<typeof row> | null> {
  return (await readView(tx, "select online, users, learners, new_today, new_7d, sessions_today from report.admin_activity_stats limit 1", [], row)).at(0) ?? null;
}
