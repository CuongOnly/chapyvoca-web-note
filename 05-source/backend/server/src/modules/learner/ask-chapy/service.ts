/**
 * @file 05-source/backend/server/src/modules/learner/ask-chapy/service.ts
 * @purpose Học viên hỏi Chapy: ghi câu hỏi (mở cuộc khi cần) → trợ lý tắt / chưa có khoá / hết hạn mức thì trả trạng thái (câu hỏi vẫn lưu, quản trị vẫn thấy) → tìm tư liệu từ gói của web + bài hướng dẫn → gọi Gemini NGOÀI giao dịch CSDL → lưu câu trả lời + nguồn đã trích
 * @exports run
 * @reuses core/assistant/{gemini-client,knowledge-cache,retrieve,prompt}, core/db/with-request, ./db
 * @standards SEC (câu hỏi/tư liệu là dữ liệu), SEC-01 (không gửi email/id cho AI), ALG (hạn mức), ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import type { askChapyContract, SupportMessage } from "@classplay/schemas";
import type { AppDeps } from "../../../core/app/app-deps";
import { geminiGenerate } from "../../../core/assistant/gemini-client";
import { cachedHelp, knowledgeFor } from "../../../core/assistant/knowledge-cache";
import { buildSystemPrompt, citedSources, cleanAnswer } from "../../../core/assistant/prompt";
import { retrieve } from "../../../core/assistant/retrieve";
import type { AuthUser } from "../../../core/auth/auth-plugin";
import { withLearnerRequest } from "../../../core/db/with-request";
import type { RouteInput } from "../../../core/http/route-from-contract";
import { addAnswer, addUserMessage, helpDocs, readSettings, recentTurns, release, reserve, type Settings } from "./db";

type Ai = "ok" | "off" | "quota" | "error";
interface Asked { readonly threadId: string; readonly settings: Settings; readonly turns: Awaited<ReturnType<typeof recentTurns>>; readonly reserved: boolean }

/** Giao dịch 1: ghi câu hỏi + đọc cài đặt và ngữ cảnh + GIỮ CHỖ một lượt AI (nguyên tử, trước khi gọi AI). */
function ask(deps: AppDeps, user: AuthUser, input: RouteInput<typeof askChapyContract>): Promise<Asked> {
  return withLearnerRequest(deps.pool, user.id, async (tx) => {
    const threadId = await addUserMessage(tx, input.body.threadId, input.body.message);
    const settings = await readSettings(tx);
    const reserved = settings.enabled && Boolean(deps.assistant?.apiKey) && (await reserve(tx));
    return { threadId, settings, turns: await recentTurns(tx, threadId), reserved };
  });
}

/** Trợ lý có được trả lời không. */
function gate(deps: AppDeps, a: Asked): Ai | null {
  if (!a.settings.enabled || !deps.assistant?.apiKey) return "off";
  return a.reserved ? null : "quota";
}

/** Gọi AI (ngoài giao dịch) → câu trả lời + nguồn, hoặc null. */
async function generate(deps: AppDeps, user: AuthUser, a: Asked, question: string): Promise<{ readonly body: string; readonly sources: SupportMessage["sources"] } | null> {
  const k = await knowledgeFor(deps.assistant?.packsDir ?? "");
  const help = await cachedHelp(Date.now(), () => withLearnerRequest(deps.pool, user.id, (tx) => helpDocs(tx)));
  const sources = retrieve(question, k, help);
  const r = await geminiGenerate({ apiKey: deps.assistant?.apiKey ?? "", model: a.settings.model, system: buildSystemPrompt(sources, a.settings.extra), turns: a.turns, ...(deps.assistant?.fetcher ? { fetcher: deps.assistant.fetcher } : {}) });
  if (!r.ok) return null;
  const body = cleanAnswer(r.value);
  return body ? { body, sources: citedSources(r.value, sources) } : null;
}

/** Hỏi Chapy. */
export async function run(input: RouteInput<typeof askChapyContract>, deps: AppDeps, user: AuthUser) {
  const a = await ask(deps, user, input);
  const left = Math.max(0, a.settings.dailyQuota - a.settings.usedToday - (a.reserved ? 1 : 0));
  const blocked = gate(deps, a);
  if (blocked) return { threadId: a.threadId, answer: null, ai: blocked, quotaLeft: left };
  const out = await generate(deps, user, a, input.body.message);
  if (!out) {
    await withLearnerRequest(deps.pool, user.id, (tx) => release(tx)); // AI lỗi → trả lượt
    return { threadId: a.threadId, answer: null, ai: "error" as const, quotaLeft: left + 1 };
  }
  await withLearnerRequest(deps.pool, user.id, (tx) => addAnswer(tx, a.threadId, out.body, out.sources));
  const answer = { id: 0, role: "assistant" as const, body: out.body, sources: out.sources, at: new Date().toISOString() };
  return { threadId: a.threadId, answer, ai: "ok" as const, quotaLeft: left };
}
