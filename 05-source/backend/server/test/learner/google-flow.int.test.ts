/**
 * @file 05-source/backend/server/test/learner/google-flow.int.test.ts
 * @purpose Luồng Google ĐẦY ĐỦ qua Better Auth (máy chủ token của Google được giả lập bằng fetch): bắt đầu → callback → về /ca-nhan với cookie phiên học viên → đọc được hồ sơ; email trùng giáo viên → về trang lỗi, không có phiên
 * @exports -
 * @reuses core/app/build-app, core/auth/{better-auth,session-resolver}, shared/testing/db
 * @standards CC-13, TS-03 (dữ liệu giả, khoá giả), SEC-04, SEC-12, ADR-0017
 * @change openspec/changes/fix-google-sign-in
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance, LightMyRequestResponse } from "fastify";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import { createAuth } from "../../src/core/auth/better-auth";
import { sessionResolver } from "../../src/core/auth/session-resolver";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";

const ORIGIN = "http://localhost:5173";
const BASE = "http://localhost:8787";
const GOOGLE = { clientId: "123456-abcdef.apps.googleusercontent.com", clientSecret: "fake-google-secret-for-tests" };
let db: TestDb;
let app: FastifyInstance;

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role, "twoFactorEnabled", "emailVerified") values ('tea-g', 'Cô Giáo', 'teacher-g@example.test', 'teacher', true, true)`);
  const auth = createAuth({ pool: db.authPool, secret: "test-only-secret-".repeat(3), baseURL: BASE, origins: [ORIGIN], production: false, libraryRateLimit: false, google: GOOGLE });
  const config = loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN, PUBLIC_URL: BASE });
  app = await buildApp(config, { pool: db.pool, ping: () => ping(db.pool), auth: sessionResolver(auth), authApi: { auth, baseURL: BASE } }, { logger: false });
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });
afterEach(() => { vi.unstubAllGlobals(); });

const PIC = "https://lh3.googleusercontent.com/a/default-user=s96-c";
const b64 = (o: object): string => Buffer.from(JSON.stringify(o)).toString("base64url");
/** id_token giả (Google ký thật; ở luồng code Better Auth chỉ giải mã phần thân). */
const idToken = (email: string, sub: string, picture: string = PIC): string => `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: "https://accounts.google.com", aud: GOOGLE.clientId, sub, email, email_verified: true, name: "Bạn Google", picture, iat: 1, exp: 9_999_999_999 })}.sig`;

/** Giả lập máy chủ token của Google cho đúng một tài khoản. */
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

/** Bắt đầu + callback; trả phản hồi callback và cookie gộp. */
async function signInWithGoogle(email: string, sub: string): Promise<{ readonly res: LightMyRequestResponse; readonly cookie: string }> {
  fakeGoogle(email, sub);
  const start = await app.inject({ method: "POST", url: "/api/auth/sign-in/social", headers: { origin: ORIGIN }, payload: { provider: "google", callbackURL: `${ORIGIN}/ca-nhan`, errorCallbackURL: `${ORIGIN}/ca-nhan?loi=google` } });
  expect(start.statusCode).toBe(200);
  const state = new URL(String(Reflect.get(Object(start.json()), "url"))).searchParams.get("state") ?? "";
  const res = await app.inject({ method: "GET", url: `/api/auth/callback/google?code=fake-code&state=${encodeURIComponent(state)}`, headers: { cookie: cookies(start) } });
  return { res, cookie: cookies(res) };
}

describe("Google sign-in, full flow", () => {
  it("a new Google user lands on /ca-nhan signed in as a learner", async () => {
    const { res, cookie } = await signInWithGoogle("new-learner@example.test", "g-001");
    expect(res.statusCode).toBe(302);
    expect(String(res.headers.location)).toBe(`${ORIGIN}/ca-nhan`);
    const me = await app.inject({ method: "GET", url: "/api/learner/profile", headers: { origin: ORIGIN, cookie } });
    expect(me.statusCode).toBe(200);
    expect(me.json()).toEqual({ googleName: "Bạn Google", googleImage: PIC, googleLinked: true, profile: null });
  });

  it("Existing learner account links with Google on matching verified email", async () => {
    await db.asSuperuser(`insert into auth."user" (id, name, email, role, "emailVerified") values ('lrn-pre', 'Bạn Sẵn', 'linked-learner@example.test', 'learner', true)`);
    const { res, cookie } = await signInWithGoogle("linked-learner@example.test", "g-link-1");
    expect(res.statusCode).toBe(302);
    expect(String(res.headers.location)).toBe(`${ORIGIN}/ca-nhan`);
    expect(cookie).toContain("session_token");
    const me = await app.inject({ method: "GET", url: "/api/learner/profile", headers: { origin: ORIGIN, cookie } });
    expect(me.statusCode).toBe(200);
    expect(me.json()).toEqual({ googleName: "Bạn Sẵn", googleImage: null, googleLinked: true, profile: null });
    expect(JSON.stringify(me.json())).not.toContain("linked-learner@example.test");
  });

  it("signing in again with the same Google account works", async () => {
    const { res } = await signInWithGoogle("new-learner@example.test", "g-001");
    expect(String(res.headers.location)).toBe(`${ORIGIN}/ca-nhan`);
  });

  it("a Google account with a teacher's email gets no session", async () => {
    const { res, cookie } = await signInWithGoogle("teacher-g@example.test", "g-002");
    expect(String(res.headers.location)).toContain("loi=google");
    expect(new URL(String(res.headers.location)).searchParams.get("error")).toMatch(/^(unable_to_create_session|account_not_linked|unable_to_link_account)$/u); // trang hiện lời nhắc dành cho giáo viên/quản trị
    expect(cookie).not.toContain("session_token");
  });
});
