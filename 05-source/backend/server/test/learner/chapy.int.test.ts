/**
 * @file 05-source/backend/server/test/learner/chapy.int.test.ts
 * @purpose Hỏi đáp Chapy (Gemini giả lập bằng fetcher): câu hỏi về 了 → tư liệu ngữ pháp thật của web được gửi kèm, khoá nằm ở header (không trên URL), câu trả lời + nguồn đã trích được lưu vào cuộc của học viên; hết hạn mức → "quota"; không khoá → "off" (câu hỏi vẫn lưu); gặp người hỗ trợ → quản trị thấy trong hộp thư, trả lời, học viên thấy; học viên khác/khách bị chặn; bài hướng dẫn quản trị viết được dùng làm tư liệu
 * @exports -
 * @reuses core/app/build-app, core/assistant/*, shared/testing/db
 * @standards CC-13, TS-03 (dữ liệu giả, khoá giả), SEC-01, SEC-04, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import type { AuthUser } from "../../src/core/auth/auth-plugin";
import { keywordsOf } from "../../src/core/assistant/retrieve";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";

const ORIGIN = "http://localhost:5173";
const FAKE_KEY = "fake-gemini-key-for-tests-0001"; // giả
let db: TestDb;
let app: FastifyInstance;
let offApp: FastifyInstance;
const calls: { url: string; key: string; body: string }[] = [];

/** Gemini giả: trả lời trích [1]. */
const fetcher = (url: string, init: RequestInit): Promise<Response> => {
  const headers = new Headers(init.headers);
  calls.push({ url, key: headers.get("x-goog-api-key") ?? "", body: typeof init.body === "string" ? init.body : "" });
  return Promise.resolve(Response.json({ candidates: [{ content: { parts: [{ text: "**了** dùng để chỉ hành động đã xong [1]. Ví dụ: 我吃了 (wǒ chī le)." }] } }] }));
};

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role) values ('cp-1', 'Một', 'cp-1@example.test', 'learner'), ('cp-2', 'Hai', 'cp-2@example.test', 'learner')`);
  await db.asSuperuser(`insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('cp-adm', 'Quản Trị', 'cp-adm@example.test', 'platform_admin', true)`);
  const resolve = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> => {
    const who = req.headers["x-test-user"];
    if (who === "admin") return Promise.resolve({ id: "cp-adm", schoolId: "", role: "platform_admin" });
    return Promise.resolve(typeof who === "string" && who.startsWith("cp-") ? { id: who, schoolId: "", role: "learner", name: who } : null);
  };
  const config = loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN });
  app = await buildApp(config, { pool: db.pool, ping: () => ping(db.pool), auth: resolve, assistant: { apiKey: FAKE_KEY, packsDir: config.zhPacksDir, fetcher } }, { logger: false });
  offApp = await buildApp(config, { pool: db.pool, ping: () => ping(db.pool), auth: resolve, assistant: { apiKey: null, packsDir: config.zhPacksDir } }, { logger: false });
  await app.inject({ method: "POST", url: "/api/learner/profile", headers: { origin: ORIGIN, "x-test-user": "cp-1" }, payload: { displayName: "Bạn Một", hskLevel: "2", persona: "worker", goal: "talk", dailyMinutes: 15, hideName: false } });
}, 60_000);
afterAll(async () => { await app.close(); await offApp.close(); await db.close(); });

const as = (who?: string) => ({ origin: ORIGIN, ...(who ? { "x-test-user": who } : {}) });
const ask = (a: FastifyInstance, who: string, message: string, threadId: string | null = null) => a.inject({ method: "POST", url: "/api/learner/support/ask", headers: as(who), payload: { threadId, message } });
const json = (r: { json: () => unknown }): Record<string, unknown> => { const v: unknown = r.json(); return typeof v === "object" && v !== null ? Object.fromEntries(Object.entries(v)) : {}; };

describe("Chapy assistant", () => {
  let thread = "";
  it("answers from our own grammar data, with the key in a header and the source saved", async () => {
    const r = await ask(app, "cp-1", "Cách dùng 了 trong câu?");
    expect(r.statusCode).toBe(200);
    const body = json(r);
    expect(body["ai"]).toBe("ok");
    thread = String(body["threadId"]);
    const call = calls.at(-1);
    expect(call?.key).toBe(FAKE_KEY);
    expect(call?.url).not.toContain(FAKE_KEY);
    expect(call?.body).toContain("TƯ LIỆU");
    expect(call?.body).toContain("了");
    expect(call?.body).not.toContain("example.test"); // không gửi email cho AI
    const opened = json(await app.inject({ method: "GET", url: `/api/learner/support/${thread}`, headers: as("cp-1") }));
    const messages = Array.isArray(opened["messages"]) ? opened["messages"] : [];
    expect(messages).toHaveLength(2);
    expect(JSON.stringify(messages.at(1))).toContain("\"kind\":");
    expect(JSON.stringify(messages.at(1))).not.toContain("**");
    expect(JSON.stringify(messages.at(1))).not.toContain("[1]"); // số trích dẫn thành chip nguồn
  });

  it("the daily quota stops AI answers (questions are still saved)", async () => {
    await app.inject({ method: "POST", url: "/api/admin/assistant", headers: as("admin"), payload: { enabled: true, model: "gemini-flash-latest", extra: "", dailyQuota: 1 } });
    const r = json(await ask(app, "cp-1", "Còn 过 thì sao?", thread));
    expect(r["ai"]).toBe("quota");
    expect(r["answer"]).toBeNull();
  });

  it("without a key the assistant is off but the question is kept", async () => {
    const r = json(await ask(offApp, "cp-1", "Xin chào"));
    expect(r["ai"]).toBe("off");
    expect(json(await app.inject({ method: "GET", url: "/api/learner/support", headers: as("cp-1") }))["threads"]).toHaveLength(2);
  });

  it("human handoff reaches the admin inbox; the admin reply reaches the learner", async () => {
    expect((await app.inject({ method: "POST", url: `/api/learner/support/${thread}/human`, headers: as("cp-1") })).statusCode).toBe(200);
    const inbox = json(await app.inject({ method: "GET", url: "/api/admin/support?status=needs_human", headers: as("admin") }));
    expect(JSON.stringify(inbox["threads"])).toContain("Bạn Một");
    expect(inbox["unread"]).toBe(1);
    expect((await app.inject({ method: "POST", url: `/api/admin/support/${thread}/reply`, headers: as("admin"), payload: { body: "Mình là hỗ trợ viên, bạn cần gì nhé?" } })).statusCode).toBe(200);
    const mine = json(await app.inject({ method: "GET", url: "/api/learner/support", headers: as("cp-1") }));
    expect(mine["unread"]).toBe(1);
  });

  it("other learners and guests are refused", async () => {
    expect((await app.inject({ method: "GET", url: `/api/learner/support/${thread}`, headers: as("cp-2") })).statusCode).toBe(404);
    expect((await ask(app, "cp-2", "chen vao", thread)).statusCode).toBe(404); // không lộ cuộc của người khác có tồn tại
    expect((await app.inject({ method: "GET", url: "/api/learner/support", headers: as() })).statusCode).toBe(401);
    expect((await app.inject({ method: "GET", url: "/api/admin/support", headers: as("cp-1") })).statusCode).toBe(403);
  });

  it("help articles written by the admin become sources", async () => {
    await app.inject({ method: "POST", url: "/api/admin/assistant", headers: as("admin"), payload: { enabled: true, model: "gemini-flash-latest", extra: "", dailyQuota: 50 } });
    await app.inject({ method: "POST", url: "/api/admin/help", headers: as("admin"), payload: { id: null, title: "Cách đổi trình độ HSK", body: "Vào Trang cá nhân rồi bấm Sửa hồ sơ để đổi trình độ.", published: true } });
    await ask(app, "cp-2", "Làm sao đổi trình độ HSK?");
    expect(calls.at(-1)?.body).toContain("Cách đổi trình độ HSK");
    expect(keywordsOf("Làm sao đổi trình độ HSK?").vi).toContain("trinh");
  });
});
