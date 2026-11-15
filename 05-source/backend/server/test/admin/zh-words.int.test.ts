/**
 * @file 05-source/backend/server/test/admin/zh-words.int.test.ts
 * @purpose Từ điển admin (zh-learning-plus): admin thêm/sửa/xoá từ, giáo viên bị chặn, dữ liệu sai (không phải chữ Hán, thiếu nghĩa) → 400, công khai đọc được danh sách
 * @exports -
 * @reuses core/app/build-app, shared/testing/db
 * @standards CC-13, TS-03 (dữ liệu giả), SEC-04, SEC-24
 * @change openspec/changes/zh-learning-plus
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import type { AuthUser } from "../../src/core/auth/auth-plugin";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";
import { adminRoute, routeFromContract } from "../../src/core/http/route-from-contract";
import { defineContract, none } from "@classplay/schemas";

const ORIGIN = "http://localhost:5173";
let db: TestDb;
let app: FastifyInstance;

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-w', 'Quản Trị', 'admw@example.test', 'platform_admin', true)`);
  const resolve = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> =>
    Promise.resolve(req.headers["x-test-user"] === "admin" ? { id: "adm-w", schoolId: "", role: "platform_admin" } : req.headers["x-test-user"] === "teacher" ? { id: "t", schoolId: "", role: "teacher" } : null);
  app = await buildApp(loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN }), { pool: db.pool, ping: () => ping(db.pool), auth: resolve }, { logger: false });
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });

const h = (who = "admin") => ({ "x-test-user": who, origin: ORIGIN });
const word = { zh: "熊猫", pinyin: "xióngmāo", meaning: "gấu trúc", wordType: "Danh từ", hanViet: "Hùng miêu" };

describe("admin Chinese dictionary", () => {
  it("admin adds and edits a word; the public list shows the latest", async () => {
    expect((await app.inject({ method: "POST", url: "/api/admin/words", headers: h(), payload: word })).statusCode).toBe(200);
    expect((await app.inject({ method: "POST", url: "/api/admin/words", headers: h(), payload: { ...word, meaning: "gấu trúc (con vật)" } })).statusCode).toBe(200);
    const list = await app.inject({ method: "GET", url: "/api/public/zh-words" });
    expect(list.json()).toEqual({ words: [{ ...word, meaning: "gấu trúc (con vật)" }] });
  });

  it("teachers cannot write; bad input is refused before the database", async () => {
    expect((await app.inject({ method: "POST", url: "/api/admin/words", headers: h("teacher"), payload: word })).statusCode).toBe(403);
    expect((await app.inject({ method: "POST", url: "/api/admin/words", headers: h(), payload: { ...word, zh: "<b>x</b>" } })).statusCode).toBe(400);
    expect((await app.inject({ method: "POST", url: "/api/admin/words", headers: h(), payload: { ...word, meaning: "" } })).statusCode).toBe(400);
  });

  it("unchanged list answers 304 to its ETag; an admin edit changes the ETag", async () => {
    const first = await app.inject({ method: "GET", url: "/api/public/zh-words" });
    const etag = typeof first.headers.etag === "string" ? first.headers.etag : "";
    expect(etag).toMatch(/^"[\w-]+"$/);
    expect(first.headers["cache-control"]).toBe("no-cache");
    const again = await app.inject({ method: "GET", url: "/api/public/zh-words", headers: { "if-none-match": etag } });
    expect(again.statusCode).toBe(304);
    expect(again.body).toBe("");
    await app.inject({ method: "POST", url: "/api/admin/words", headers: h(), payload: { ...word, meaning: "gấu trúc lớn" } });
    const changed = await app.inject({ method: "GET", url: "/api/public/zh-words", headers: { "if-none-match": etag } });
    expect(changed.statusCode).toBe(200);
    expect(changed.headers.etag).not.toBe(etag);
  });

  it("revalidate is refused on signed-in routes (they must stay no-store)", () => {
    const c = defineContract({ action: "x", method: "GET", path: "/api/admin/x", auth: "admin", status: 200, revalidate: true, params: none, query: none, body: none, response: none });
    expect(() => { routeFromContract(app, { pool: db.pool, ping: () => ping(db.pool), auth: () => Promise.resolve(null) }, adminRoute(c, () => Promise.resolve({}))); }).toThrow(/public GET/);
  });

  it("other API routes stay no-store", async () => {
    expect((await app.inject({ method: "POST", url: "/api/admin/words", headers: h(), payload: word })).headers["cache-control"]).toBe("no-store");
  });

  it("admin deletes a word; deleting again is refused", async () => {
    expect((await app.inject({ method: "POST", url: "/api/admin/words/delete", headers: h(), payload: { zh: "熊猫" } })).statusCode).toBe(200);
    expect((await app.inject({ method: "POST", url: "/api/admin/words/delete", headers: h(), payload: { zh: "熊猫" } })).statusCode).not.toBe(200);
    expect((await app.inject({ method: "GET", url: "/api/public/zh-words" })).json()).toEqual({ words: [] });
  });
});
