/**
 * @file 05-source/backend/server/test/learner/learner.int.test.ts
 * @purpose Học viên Google (add-google-sign-in): bắt đầu đăng nhập Google trả URL của Google với redirect đúng; phiên Google của giáo viên/quản trị bị chặn (không bỏ qua TOTP), học viên thì được; khoá Google thiếu nửa → dừng khởi động; hồ sơ học viên lưu/đọc được, giáo viên và khách bị chặn, tên có link → 400
 * @exports -
 * @reuses core/app/build-app, core/auth/{better-auth,social-guard}, core/config/secrets, shared/testing/db
 * @standards CC-13, TS-03 (dữ liệu giả), SEC-04, SEC-12, ADR-0017
 * @change openspec/changes/add-google-sign-in
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import type { AuthUser } from "../../src/core/auth/auth-plugin";
import { makeSignature } from "better-auth/crypto";
import { createAuth, type ChapyAuth } from "../../src/core/auth/better-auth";
import { sessionResolver } from "../../src/core/auth/session-resolver";
import { logUrl } from "../../src/core/observability/logger";
import { guardAccountCreate, guardSessionCreate, socialSessionAllowed } from "../../src/core/auth/social-guard";
import { loadConfig } from "../../src/core/config/load-config";
import { loadSecrets } from "../../src/core/config/secrets";
import { ping } from "../../src/core/db/pool";

const ORIGIN = "http://localhost:5173";
const BASE = "http://localhost:8787";
const FAKE_GOOGLE = { clientId: "123456-abcdef.apps.googleusercontent.com", clientSecret: "fake-google-secret-for-tests" }; // giả, không phải khoá thật
let db: TestDb;
let app: FastifyInstance;
let authApp: FastifyInstance;
let realApp: FastifyInstance;
let auth: ChapyAuth;
const SECRET = "test-only-secret-".repeat(3);

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role) values ('lrn-1', 'Bạn Học', 'lrn-1@example.test', 'learner')`);
  const resolve = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> => {
    const who = req.headers["x-test-user"];
    if (who === "learner") return Promise.resolve({ id: "lrn-1", schoolId: "", role: "learner", name: "Bạn Học" });
    return Promise.resolve(who === "teacher" ? { id: "t", schoolId: "", role: "teacher" } : null);
  };
  const config = loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN, PUBLIC_URL: BASE });
  app = await buildApp(config, { pool: db.pool, ping: () => ping(db.pool), auth: resolve }, { logger: false });
  auth = createAuth({ pool: db.authPool, secret: SECRET, baseURL: BASE, origins: [ORIGIN], production: false, libraryRateLimit: false, google: FAKE_GOOGLE });
  authApp = await buildApp(config, { pool: db.pool, ping: () => ping(db.pool), auth: resolve, authApi: { auth, baseURL: BASE } }, { logger: false });
  realApp = await buildApp(config, { pool: db.pool, ping: () => ping(db.pool), auth: sessionResolver(auth), authApi: { auth, baseURL: BASE } }, { logger: false });
}, 60_000);
afterAll(async () => { await app.close(); await authApp.close(); await realApp.close(); await db.close(); });

const h = (who?: string) => ({ origin: ORIGIN, ...(who ? { "x-test-user": who } : {}) });
const profile = { displayName: "Bạn Na", hskLevel: "3", persona: "worker", goal: "talk", dailyMinutes: 20, hideName: false };

describe("Google sign-in", () => {
  it("starting Google sign-in returns the Google URL with our callback", async () => {
    const r = await authApp.inject({ method: "POST", url: "/api/auth/sign-in/social", headers: h(), payload: { provider: "google", callbackURL: `${ORIGIN}/ca-nhan` } });
    expect(r.statusCode).toBe(200);
    const url = new URL(String(Reflect.get(Object(r.json()), "url")));
    expect(url.hostname).toBe("accounts.google.com");
    expect(url.searchParams.get("redirect_uri")).toBe(`${BASE}/api/auth/callback/google`);
  });

  it("Google sessions are refused for teachers and admins (TOTP cannot be skipped)", async () => {
    expect(socialSessionAllowed("/callback/:id", "learner")).toBe(true);
    expect(socialSessionAllowed("/callback/:id", "teacher")).toBe(false);
    expect(socialSessionAllowed("/sign-in/social", "platform_admin")).toBe(false);
    expect(socialSessionAllowed("/sign-in/email", "teacher")).toBe(true);
    const ctx = (role: string) => ({ path: "/callback/:id", context: { internalAdapter: { findUserById: () => Promise.resolve({ role }) } } });
    expect(await guardSessionCreate({ userId: "x" }, ctx("platform_admin"))).toBe(false);
    expect(await guardSessionCreate({ userId: "x" }, ctx("learner"))).toBe(true);
    expect(await guardSessionCreate({ userId: "x" }, null)).toBe(true);
  });

  it("Google keys must come as a pair", () => {
    const base = { DATABASE_URL: "postgres://app:not-a-real-secret@db:5432/x" };
    expect(loadSecrets(base).google).toBeNull();
    expect(loadSecrets({ ...base, GOOGLE_CLIENT_ID: FAKE_GOOGLE.clientId, GOOGLE_CLIENT_SECRET: FAKE_GOOGLE.clientSecret }).google?.clientId).toBe(FAKE_GOOGLE.clientId);
    expect(() => loadSecrets({ ...base, GOOGLE_CLIENT_ID: FAKE_GOOGLE.clientId })).toThrow(/GOOGLE_CLIENT_SECRET/);
    expect(JSON.stringify(loadSecrets({ ...base, GOOGLE_CLIENT_ID: FAKE_GOOGLE.clientId, GOOGLE_CLIENT_SECRET: FAKE_GOOGLE.clientSecret }))).not.toContain(FAKE_GOOGLE.clientSecret);
  });
});

/** Cookie phiên THẬT của một học viên (tạo qua adapter của thư viện, ký như Better Auth). */
async function learnerCookie(): Promise<string> {
  const ctx = await auth.$context;
  const user = await ctx.internalAdapter.createUser({ name: "Học Viên Thật", email: "lrn-real@example.test", emailVerified: true, role: "learner" }, { method: "admin" });
  const session = await ctx.internalAdapter.createSession(user.id, false);
  return `chapy.session_token=${encodeURIComponent(`${session.token}.${await makeSignature(session.token, SECRET)}`)}`;
}

describe("real learner session", () => {
  it("reaches learner routes, but not auth account endpoints or teacher routes", async () => {
    const cookie = await learnerCookie();
    const h2 = { origin: ORIGIN, cookie };
    expect((await realApp.inject({ method: "GET", url: "/api/learner/profile", headers: h2 })).statusCode).toBe(200);
    for (const url of ["/api/auth/update-user", "/api/auth/change-email", "/api/auth/delete-user", "/api/auth/link-social", "/api/auth/two-factor/enable"]) {
      expect((await realApp.inject({ method: "POST", url, headers: h2, payload: {} })).statusCode).toBe(403);
    }
    expect((await realApp.inject({ method: "GET", url: "/api/auth/get-session", headers: h2 })).statusCode).toBe(403); // trả email → không cho học viên
    expect((await realApp.inject({ method: "GET", url: "/api/classes", headers: h2 })).statusCode).toBe(401);
  });

  it("Google accounts can attach only to learners; OAuth codes never reach the log", async () => {
    const ctx = (role: string) => ({ path: "/callback/:id", context: { internalAdapter: { findUserById: () => Promise.resolve({ role }) } } });
    expect(await guardAccountCreate({ userId: "x", providerId: "google" }, ctx("teacher"))).toBe(false);
    expect(await guardAccountCreate({ userId: "x", providerId: "google" }, ctx("learner"))).toBe(true);
    expect(await guardAccountCreate({ userId: "x", providerId: "credential" }, ctx("platform_admin"))).toBe(true);
    expect(logUrl("/api/auth/callback/google?code=abc&state=def")).toBe("/api/auth/callback/google");
    expect(logUrl("/api/learner/profile")).toBe("/api/learner/profile");
  });
});

describe("learner profile", () => {
  it("a new learner has no profile yet; the Google name is offered", async () => {
    const r = await app.inject({ method: "GET", url: "/api/learner/profile", headers: h("learner") });
    expect(r.json()).toEqual({ googleName: "Bạn Học", profile: null });
  });

  it("learner saves and edits the profile", async () => {
    expect((await app.inject({ method: "POST", url: "/api/learner/profile", headers: h("learner"), payload: profile })).statusCode).toBe(200);
    expect((await app.inject({ method: "POST", url: "/api/learner/profile", headers: h("learner"), payload: { ...profile, hskLevel: "4", hideName: true } })).statusCode).toBe(200);
    const r = await app.inject({ method: "GET", url: "/api/learner/profile", headers: h("learner") });
    expect(r.json()).toEqual({ googleName: "Bạn Học", profile: { ...profile, hskLevel: "4", hideName: true } });
    expect(r.body).not.toContain("example.test"); // không bao giờ trả email
  });

  it("guests and teachers are refused; links in the name are refused", async () => {
    expect((await app.inject({ method: "GET", url: "/api/learner/profile", headers: h() })).statusCode).toBe(401);
    expect((await app.inject({ method: "POST", url: "/api/learner/profile", headers: h("teacher"), payload: profile })).statusCode).toBe(401);
    expect((await app.inject({ method: "POST", url: "/api/learner/profile", headers: h("learner"), payload: { ...profile, displayName: "vào www.spam.vn" } })).statusCode).toBe(400);
    expect((await app.inject({ method: "POST", url: "/api/learner/profile", headers: h("learner"), payload: { ...profile, hskLevel: "10" } })).statusCode).toBe(400);
  });
});
