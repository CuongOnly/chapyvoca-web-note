/**
 * @file 05-source/backend/server/src/modules/learner/ask-chapy/db.ts
 * @purpose Đọc/ghi cho `ask-chapy`: cài đặt trợ lý + số câu đã dùng hôm nay (report.assistant_settings), ghi câu hỏi (api.support_add_user_message), 8 tin gần nhất của cuộc, bài hướng dẫn đã xuất bản (làm tư liệu), ghi câu trả lời (api.support_add_assistant_message)
 * @exports readSettings, addUserMessage, recentTurns, helpDocs, reserve, release, addAnswer, Settings
 * @reuses core/db/{read-view,call-function}, core/assistant/knowledge (KnowledgeDoc, foldVi)
 * @standards SQL-06, SQL-07, SEC-04, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import type { SupportMessage } from "@classplay/schemas";
import { z } from "zod";
import { foldVi, type KnowledgeDoc } from "../../../core/assistant/knowledge";
import { callFunction } from "../../../core/db/call-function";
import { readView } from "../../../core/db/read-view";
import type { Tx } from "../../../core/db/with-request";

const settings = z.object({ enabled: z.boolean(), model: z.string(), extra: z.string(), daily_quota: z.coerce.number().int(), used_today: z.coerce.number().int() });
const turn = z.object({ role: z.enum(["user", "assistant", "admin"]), body: z.string() });
const help = z.object({ title: z.string(), body: z.string() });
const HELP_TEXT = 1500;

/** Cài đặt + mức đã dùng. */
export interface Settings { readonly enabled: boolean; readonly model: string; readonly extra: string; readonly dailyQuota: number; readonly usedToday: number }

/** Cài đặt trợ lý (một dòng). */
export async function readSettings(tx: Tx): Promise<Settings> {
  const r = (await readView(tx, "select enabled, model, extra, daily_quota, used_today from report.assistant_settings limit 1", [], settings)).at(0);
  return r ? { enabled: r.enabled, model: r.model, extra: r.extra, dailyQuota: r.daily_quota, usedToday: r.used_today } : { enabled: false, model: "", extra: "", dailyQuota: 0, usedToday: 0 };
}

/** Ghi câu hỏi (mở cuộc khi null) → id cuộc. */
export function addUserMessage(tx: Tx, thread: string | null, body: string): Promise<string> {
  return callFunction(tx, "select api.support_add_user_message($1::uuid, $2) as v", [thread, body], z.string());
}

/** 8 tin gần nhất (cũ trước) để làm ngữ cảnh. */
export async function recentTurns(tx: Tx, thread: string): Promise<{ readonly role: "user" | "model"; readonly text: string }[]> {
  const rows = await readView(tx, "select role, body from report.support_messages where thread_id = $1::uuid order by id desc limit 8", [thread], turn);
  return rows.reverse().map((r) => ({ role: r.role === "user" ? "user" : "model", text: r.body }));
}

/** Bài hướng dẫn đã xuất bản → tư liệu. */
export async function helpDocs(tx: Tx): Promise<KnowledgeDoc[]> {
  const rows = await readView(tx, "select title, body from report.help_articles where published limit 200", [], help);
  return rows.map((r) => ({ kind: "help", label: r.title, href: "/hoi-dap", text: r.body.slice(0, HELP_TEXT), key: foldVi(r.title + " " + r.body) }));
}

/** Giữ chỗ một lượt AI (nguyên tử) — false = hết hạn mức hôm nay. */
export function reserve(tx: Tx): Promise<boolean> {
  return callFunction(tx, "select api.support_reserve_answer() as v", [], z.boolean());
}

/** Trả lại lượt khi AI không trả lời được. */
export async function release(tx: Tx): Promise<void> {
  await callFunction(tx, "select api.support_release_answer() as v", [], z.unknown());
}

/** Ghi câu trả lời + nguồn. */
export async function addAnswer(tx: Tx, thread: string, body: string, sources: SupportMessage["sources"]): Promise<void> {
  await callFunction(tx, "select api.support_add_assistant_message($1::uuid, $2, $3::jsonb) as v", [thread, body, JSON.stringify(sources)], z.unknown());
}
