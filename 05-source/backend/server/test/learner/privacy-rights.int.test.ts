/**
 * @file 05-source/backend/server/test/learner/privacy-rights.int.test.ts
 * @purpose Kiểm thử quyền riêng tư học viên (add-learner-privacy-rights): POST /api/learner/consent lưu bằng chứng đồng ý, DELETE /api/learner/account xoá toàn bộ dữ liệu app.* + gọi deleteLearnerAuth, không chạm tài khoản khác, từ chối khách (401)
 * @exports -
 * @reuses core/app/build-app, shared/testing/db
 * @standards CC-13, SEC-04
 * @change openspec/changes/add-learner-privacy-rights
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
const deletedAuthIds: string[] = [];

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role) values ('lrn-priv-a', 'A', 'priv-a@example.test', 'learner'), ('lrn-priv-b', 'B', 'priv-b@example.test', 'learner')`);
  const resolve = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> => {
    const id = req.headers["x-test-user"];
    return Promise.resolve(typeof id === "string" ? { id, schoolId: "", role: "learner" } : null);
  };
  app = await buildApp(loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN }), {
    pool: db.pool, ping: () => ping(db.pool), auth: resolve,
    deleteLearnerAuth: (uid) => { deletedAuthIds.push(uid); return Promise.resolve(); },
  }, { logger: false });
}, 60_000);

afterAll(async () => { await app.close(); await db.close(); });

describe("Learner privacy rights (Luật 91/2025/QH15)", () => {
  it("records consent and deletes all learner data + auth record immediately", async () => {
    const asA = { "x-test-user": "lrn-priv-a", origin: ORIGIN };
    const asB = { "x-test-user": "lrn-priv-b", origin: ORIGIN };

    expect((await app.inject({ method: "POST", url: "/api/learner/consent", headers: { origin: ORIGIN }, payload: { purpose: "account", policyVersion: "2026-12" } })).statusCode).toBe(401);
    expect((await app.inject({ method: "POST", url: "/api/learner/account/delete", headers: { origin: ORIGIN } })).statusCode).toBe(401);

    expect((await app.inject({ method: "POST", url: "/api/learner/profile", headers: asA, payload: { displayName: "Hoc Vien A", hskLevel: "1", persona: "worker", goal: "work", dailyMinutes: 15, hideName: false } })).statusCode).toBe(200);
    expect((await app.inject({ method: "POST", url: "/api/learner/profile", headers: asB, payload: { displayName: "Hoc Vien B", hskLevel: "2", persona: "student", goal: "exam", dailyMinutes: 20, hideName: false } })).statusCode).toBe(200);

    const consent = await app.inject({ method: "POST", url: "/api/learner/consent", headers: asA, payload: { purpose: "support", policyVersion: "2026-12" } });
    expect(consent.statusCode).toBe(200);
    expect(consent.json()).toEqual({ ok: true });

    const del = await app.inject({ method: "POST", url: "/api/learner/account/delete", headers: asA });
    expect(del.statusCode).toBe(200);
    expect(del.json()).toEqual({ deleted: true });
    expect(deletedAuthIds).toEqual(["lrn-priv-a"]);

    const profA = (await app.inject({ method: "GET", url: "/api/learner/profile", headers: asA })).json<{ profile: unknown }>();
    expect(profA.profile).toBeNull();
    const profB = (await app.inject({ method: "GET", url: "/api/learner/profile", headers: asB })).json<{ profile: { displayName: string } | null }>();
    expect(profB.profile?.displayName).toBe("Hoc Vien B");
  });
});
