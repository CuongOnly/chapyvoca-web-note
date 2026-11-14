/**
 * @file 05-source/backend/server/src/core/assistant/support-rows.ts
 * @purpose Đọc + đổi dạng dòng view hỏi đáp dùng chung cho route học viên và quản trị: danh sách cuộc, một cuộc, tin nhắn (sources kiểm Zod), bài hướng dẫn; câu SQL hằng, tham số bind
 * @exports readThreads, readThread, readMessages, readHelp, adminUnread, ThreadRow
 * @reuses core/db/read-view, schemas (support.schema)
 * @standards SQL-06, SQL-07, SEC-01
 * @change openspec/changes/add-chapy-assistant
 */
import { SUPPORT_STATUSES, supportSourceSchema, type HelpArticle, type SupportMessage, type SupportThread } from "@classplay/schemas";
import { z } from "zod";
import { readView } from "../db/read-view";
import type { Tx } from "../db/with-request";

const MAX_SOURCES = 6;
const MAX_NAME = 40;
const thread = z.object({
  id: z.string(), title: z.string(), status: z.enum(SUPPORT_STATUSES), unread_admin: z.boolean(), unread_user: z.boolean(),
  last_message_at: z.coerce.date(), learner_name: z.string(), preview: z.string().nullable(), needs_review: z.boolean(),
});
const message = z.object({ id: z.coerce.number().int(), role: z.enum(["user", "assistant", "admin"]), body: z.string(), sources: z.array(supportSourceSchema).max(MAX_SOURCES).catch([]), created_at: z.coerce.date(), rating: z.coerce.number().int().nullable() });
const help = z.object({ id: z.string(), title: z.string(), body: z.string(), published: z.boolean() });

/** Một dòng cuộc (view). */
export type ThreadRow = z.output<typeof thread>;

/** Dòng → cuộc (cờ chưa đọc theo phía người xem). */
const toThread = (r: ThreadRow, side: "user" | "admin"): SupportThread => ({
  id: r.id, title: r.title, status: r.status, unread: side === "admin" ? r.unread_admin : r.unread_user,
  lastMessageAt: r.last_message_at.toISOString(), preview: r.preview, learnerName: r.learner_name.slice(0, MAX_NAME), ...(side === "admin" ? { needsReview: r.needs_review } : {}), // cờ phân loại nội bộ: chỉ quản trị
});

/** Các cuộc người xem được (mới nhất trước); lọc trạng thái khi có. */
export async function readThreads(tx: Tx, side: "user" | "admin", status: string | null): Promise<SupportThread[]> {
  const rows = await readView(tx, "select id, title, status, unread_admin, unread_user, last_message_at, learner_name, preview, needs_review from report.support_threads where ($1::text is null or status = $1 or ($1 = 'needs_review' and needs_review)) order by last_message_at desc limit 300", [status], thread);
  return rows.map((r) => toThread(r, side));
}

/** Một cuộc (null khi không thấy — RLS). */
export async function readThread(tx: Tx, side: "user" | "admin", id: string): Promise<SupportThread | null> {
  const rows = await readView(tx, "select id, title, status, unread_admin, unread_user, last_message_at, learner_name, preview, needs_review from report.support_threads where id = $1::uuid limit 1", [id], thread);
  const r = rows.at(0);
  return r ? toThread(r, side) : null;
}

/** Tin nhắn của một cuộc (cũ trước; `last` = chỉ n tin mới nhất). */
export async function readMessages(tx: Tx, id: string): Promise<SupportMessage[]> {
  const rows = await readView(tx, "select id, role, body, sources, created_at, rating from report.support_messages where thread_id = $1::uuid order by id limit 500", [id], message);
  return rows.map((r) => ({ id: r.id, role: r.role, body: r.body, sources: r.sources, at: r.created_at.toISOString(), rating: ratingOf(r.rating) }));
}

/** Giá trị đánh giá đã lưu → 1 / -1 / null. */
const ratingOf = (n: number | null): 1 | -1 | null => (n === 1 ? 1 : n === -1 ? -1 : null);

const count = z.object({ n: z.coerce.number().int() });

/** Số cuộc quản trị chưa đọc (một câu đếm). */
export async function adminUnread(tx: Tx): Promise<number> {
  return (await readView(tx, "select count(*) as n from report.support_threads where unread_admin limit 1", [], count)).at(0)?.n ?? 0;
}

/** Bài hướng dẫn người xem được (RLS: đã xuất bản, hoặc tất cả với quản trị). */
export async function readHelp(tx: Tx): Promise<HelpArticle[]> {
  return readView(tx, "select id, title, body, published from report.help_articles order by title limit 500", [], help);
}
