/**
 * @file 05-source/backend/server/test/learner/support-rating.int.test.ts
 * @purpose Đánh giá hỗ trợ qua HTTP: học viên 👎 câu trả lời của Chapy → tin mang đánh giá, quản trị thấy cuộc trong bộ lọc "cần xem lại" + số liệu; người khác / câu hỏi của chính mình / mã sai bị chặn; quản trị trả lời → hết "cần xem lại"
 * @exports -
 * @reuses core/app/build-app, shared/testing/db
 * @standards CC-13, TS-03 (dữ liệu giả, khoá giả), SEC-04, ADR-0018
 * @change openspec/changes/add-support-rating
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import type { AuthUser } from "../../src/core/auth/auth-plugin";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";

const ORIGIN = "http://localhost:5173";
let db: TestDb;
let app: FastifyInstance;
const fetcher = (): Promise<Response> => Promise.resolve(Response.json({ candidates: [{ content: { parts: [{ text: "Bổ ngữ kết quả đứng sau động từ [1]." }] } }] }));

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role) values ('rt-1', 'Một', 'rt-1@example.test', 'learner'), ('rt-2', 'Hai', 'rt-2@example.test', 'learner')`);
  await db.asSuperuser(`insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('rt-adm', 'Quản Trị', 'rt-adm@example.test', 'platform_admin', true)`);
  const resolve = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> => {
    const who = req.headers["x-test-user"];
    if (who === "admin") return Promise.resolve({ id: "rt-adm", schoolId: "", role: "platform_admin" });
    return Promise.resolve(typeof who === "string" && who.startsWith("rt-") ? { id: who, schoolId: "", role: "learner", name: who } : null);
  };
  const config = loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN });
  app = await buildApp(config, { pool: db.pool, ping: () => ping(db.pool), auth: resolve, assistant: { apiKey: "fake-gemini-key-for-tests-0002", packsDir: config.zhPacksDir, fetcher } }, { logger: false });
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });

const as = (who: string) => ({ origin: ORIGIN, "x-test-user": who });
const rate = (who: string, id: string | number, rating: number) => app.inject({ method: "POST", url: `/api/learner/support/messages/${String(id)}/rate`, headers: as(who), payload: { rating } });
interface Msg { readonly id: number; readonly role: string; readonly rating?: number | null }
interface ThreadBody { readonly messages: readonly Msg[] }
interface Inbox { readonly threads: readonly { readonly id: string; readonly needsReview?: boolean }[] }

describe("support answer ratings", () => {
  let thread = "";
  let answer = 0;
  let question = 0;

  it("a learner rates Chapy's answer as not right", async () => {
    const asked = await app.inject({ method: "POST", url: "/api/learner/support/ask", headers: as("rt-1"), payload: { threadId: null, message: "Bổ ngữ kết quả là gì?" } });
    thread = String(Reflect.get(Object(asked.json()), "threadId"));
    const body = (await app.inject({ method: "GET", url: `/api/learner/support/${thread}`, headers: as("rt-1") })).json<ThreadBody>();
    answer = body.messages.find((m) => m.role === "assistant")?.id ?? 0;
    question = body.messages.find((m) => m.role === "user")?.id ?? 0;
    expect((await rate("rt-1", answer, -1)).statusCode).toBe(200);
    const after = (await app.inject({ method: "GET", url: `/api/learner/support/${thread}`, headers: as("rt-1") })).json<ThreadBody>();
    expect(after.messages.find((m) => m.id === answer)?.rating).toBe(-1);
  });

  it("other learners, own questions and bad ids are refused", async () => {
    expect((await rate("rt-2", answer, 1)).statusCode).toBe(404); // không lộ tin có tồn tại
    expect((await rate("rt-1", question, 1)).statusCode).toBe(404);
    expect((await rate("rt-1", "abc", 1)).statusCode).toBe(400);
    expect((await rate("rt-1", answer, 3)).statusCode).toBe(400);
  });

  it("admins see the thread to review and the stats, until they reply", async () => {
    const inbox = (await app.inject({ method: "GET", url: "/api/admin/support?status=needs_review", headers: as("admin") })).json<Inbox>();
    expect(inbox.threads.map((x) => x.id)).toEqual([thread]);
    const stats = await app.inject({ method: "GET", url: "/api/admin/support/ratings", headers: as("admin") });
    expect(stats.json()).toMatchObject({ ratedAll: 1, helpfulAll: 0, needsReview: 1 });
    expect((await app.inject({ method: "GET", url: "/api/admin/support/ratings", headers: as("rt-1") })).statusCode).toBe(403);
    await app.inject({ method: "POST", url: `/api/admin/support/${thread}/reply`, headers: as("admin"), payload: { body: "Mình giải thích lại nhé." } });
    const later = (await app.inject({ method: "GET", url: "/api/admin/support?status=needs_review", headers: as("admin") })).json<Inbox>();
    expect(later.threads).toHaveLength(0);
  });
});
