/**
 * @file 05-source/backend/server/src/modules/admin/get-admin-users/db.ts
 * @purpose Đọc report.admin_users (mới đăng ký trước, tối đa 2000)
 * @exports query
 * @reuses core/db/read-view | call-function
 * @standards SQL-06
 * @change openspec/changes/add-admin-activity
 */
import { z } from "zod";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const row = z.object({
  user_key: z.string(), name: z.string(), masked_email: z.string(), role: z.enum(["learner", "teacher", "school_admin", "platform_admin"]), hsk_level: z.string().nullable(), persona: z.string().nullable(),
  created_at: z.coerce.date(), google: z.boolean(), last_seen_at: z.coerce.date().nullable(), sessions: z.coerce.number().int(), online: z.boolean(), free: z.boolean(), access_last_day: z.string().nullable(),
});

/** Người dùng. */
export function query(tx: Tx): Promise<z.output<typeof row>[]> {
  return readView(tx, "select user_key, name, masked_email, role, hsk_level, persona, created_at, google, last_seen_at, sessions, online, free, access_last_day from report.admin_users order by created_at desc limit 2000", [], row);
}
