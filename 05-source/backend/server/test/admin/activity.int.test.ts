/**
 * @file 05-source/backend/server/test/admin/activity.int.test.ts
 * @purpose Nhật ký phiên qua luồng Better Auth THẬT (Google giả lập bằng fetch): đăng nhập → có dòng phiên cách "google" đang trực tuyến; báo còn hoạt động trả 200; đăng xuất → phiên kết thúc "signout"; khách không gọi được presence
 * @exports -
 * @reuses core/app/build-app, core/auth/{better-auth,session-resolver,session-log}, modules/admin/get-admin-sessions/db, shared/testing/db
 * @standards CC-13, TS-03 (dữ liệu giả, khoá giả), SEC-01, SEC-04, ADR-0017
 * @change openspec/changes/add-admin-activity
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance, LightMyRequestResponse } from "fastify";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import { createAuth } from "../../src/core/auth/better-auth";
import { sessionLogger } from "../../src/core/auth/session-log";
import { sessionResolver } from "../../src/core/auth/session-resolver";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";
import { withAdminRequest } from "../../src/core/db/with-request";
import { query as adminSessions } from "../../src/modules/admin/get-admin-sessions/db";

const ORIGIN = "http://localhost:5173";
const BASE = "http://localhost:8787";
const GOOGLE = { clientId: "123456-abcdef.apps.googleusercontent.com", clientSecret: "fake-google-secret-for-tests" };
let db: TestDb;
let app: FastifyInstance;

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role, "twoFactorEnabled", "emailVerified") values ('act-adm', 'Quản Trị', 'act-adm@example.test', 'platform_admin', true, true)`);
  const auth = createAuth({ pool: db.authPool, secret: "test-only-secret-".repeat(3), baseURL: BASE, origins: [ORIGIN], production: false, libraryRateLimit: false, google: GOOGLE, sessionLog: sessionLogger(db.pool) });
  const config = loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN, PUBLIC_URL: BASE });
  app = await buildApp(config, { pool: db.pool, ping: () => ping(db.pool), auth: sessionResolver(auth), authApi: { auth, baseURL: BASE } }, { logger: false });
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });
afterEach(() => { vi.unstubAllGlobals(); });

const b64 = (o: object): string => Buffer.from(JSON.stringify(o)).toString("base64url");
const idToken = (email: string, sub: string): string => `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: "https://accounts.google.com", aud: GOOGLE.clientId, sub, email, email_verified: true, name: "Bạn Nhật Ký", iat: 1, exp: 9_999_999_999 })}.sig`;

/** Giả lập máy chủ token của Google. */
function fakeGoogle(email: string, sub: string): void {
  const real = globalThis.fetch;
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url.startsWith("https://oauth2.googleapis.com/token")) return Promise.resolve(Response.json({ access_token: "fake-access", id_token: idToken(email, sub), expires_in: 3600, token_type: "Bearer", scope: "openid email profile" }));
    return real(input, init);
  });
}

const cookies = (r: LightMyRequestResponse): string => {
  const raw = r.headers["set-cookie"];
  return (Array.isArray(raw) ? raw : raw ? [raw] : []).map((c) => c.split(";")[0] ?? "").filter((c) => !c.endsWith("=")).join("; ");
};

/** Đăng nhập Google; trả cookie phiên. */
async function signIn(email: string, sub: string): Promise<string> {
  fakeGoogle(email, sub);
  const start = await app.inject({ method: "POST", url: "/api/auth/sign-in/social", headers: { origin: ORIGIN }, payload: { provider: "google", callbackURL: `${ORIGIN}/ca-nhan` } });
  const state = new URL(String(Reflect.get(Object(start.json()), "url"))).searchParams.get("state") ?? "";
  const res = await app.inject({ method: "GET", url: `/api/auth/callback/google?code=fake-code&state=${encodeURIComponent(state)}`, headers: { cookie: cookies(start) } });
  return cookies(res);
}

const history = () => withAdminRequest(db.pool, "act-adm", (tx) => adminSessions(tx));

describe("session log", () => {
  it("Google sign-in, presence and sign-out are recorded", async () => {
    const cookie = await signIn("log-learner@example.test", "g-log-1");
    expect(cookie).toContain("session_token");
    const open = (await history()).filter((s) => s.name === "Bạn Nhật Ký");
    expect(open).toHaveLength(1);
    expect(open[0]).toMatchObject({ role: "learner", method: "google", state: "online", ended_at: null });
    const seen = await app.inject({ method: "POST", url: "/api/learner/presence", headers: { origin: ORIGIN, cookie } });
    expect(seen.statusCode).toBe(200);
    const out = await app.inject({ method: "POST", url: "/api/auth/sign-out", headers: { origin: ORIGIN, cookie }, payload: {} });
    expect(out.statusCode).toBe(200);
    const done = (await history()).find((s) => s.name === "Bạn Nhật Ký");
    expect(done?.state).toBe("signout");
    expect(done?.ended_at).toBeInstanceOf(Date);
  });

  it("a guest cannot report presence", async () => {
    const res = await app.inject({ method: "POST", url: "/api/learner/presence", headers: { origin: ORIGIN } });
    expect(res.statusCode).toBe(401);
  });
});
