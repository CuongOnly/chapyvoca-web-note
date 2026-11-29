/**
 * @file 05-source/backend/server/test/core/auth.int.test.ts
 * @purpose Spec accounts trên app thật + Better Auth + PGlite: Argon2id, không tự đăng ký, TOTP bắt buộc trước khi gọi API, cookie httpOnly SameSite=Lax, token không nằm trong thân JSON, lỗi đăng nhập không lộ tài khoản, kiểm Origin, đổi mật khẩu thu hồi phiên khác
 * @exports -
 * @reuses core/auth/*, shared/testing/db
 * @standards CC-13, TS-03 (synthetic data only), SEC-12, SEC-13, SEC-21
 * @change openspec/changes/server-auth
 */
import { base32 } from "@better-auth/utils/base32";
import { createOTP } from "@better-auth/utils/otp";
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance, LightMyRequestResponse } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import { createAuth, type ChapyAuth } from "../../src/core/auth/better-auth";
import { createPlatformAdmin } from "../../src/core/auth/create-platform-admin";
import { createTeacher } from "../../src/core/auth/create-teacher";
import { sessionResolver } from "../../src/core/auth/session-resolver";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";

const ORIGIN = "http://localhost:5173";
const BASE = "http://localhost:8787";
const PW = "mat-khau-thu-nghiem-01"; // mật khẩu giả cho test
let db: TestDb;
let auth: ChapyAuth;
let app: FastifyInstance;
let school = "";

beforeAll(async () => {
  db = await withTestDb();
  school = await db.newSchool("Trường Thử");
  auth = createAuth({ pool: db.authPool, secret: "test-only-secret-".repeat(3), baseURL: BASE, origins: [ORIGIN], production: false, libraryRateLimit: false });
  const config = loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN, PUBLIC_URL: BASE });
  app = await buildApp(config, { pool: db.pool, ping: () => ping(db.pool), auth: sessionResolver(auth), authApi: { auth, baseURL: BASE } }, { logger: false });
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });

const cookiesOf = (r: LightMyRequestResponse): string => {
  const raw = r.headers["set-cookie"];
  const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return list.map((c) => c.split(";")[0] ?? "").filter((c) => !c.endsWith("=")).join("; ");
};
let ipSeq = 0; // mỗi yêu cầu một IP giả: test kiểm logic tài khoản, không đụng giới hạn theo IP (đã có test riêng)
const post = (url: string, payload: object, cookie = "", origin = ORIGIN) =>
  app.inject({ method: "POST", url, payload, remoteAddress: "10.9." + String(Math.floor(++ipSeq / 250)) + "." + String(ipSeq % 250 + 1), headers: { origin, ...(cookie ? { cookie } : {}) } });
const signIn = (email: string, password = PW) => post("/api/auth/sign-in/email", { email, password });

/** Mã TOTP hiện tại từ totpURI. */
async function totpFrom(uri: string): Promise<string> {
  const secret = new URL(uri).searchParams.get("secret") ?? "";
  return createOTP(new TextDecoder().decode(base32.decode(secret))).totp();
}

/** Tạo giáo viên (mã ghi danh trả kèm). */
const newTeacher = (email: string) => createTeacher(auth, { name: "Cô Thử", email, password: PW, schoolId: school }, Date.now());

/** Giáo viên đã bật TOTP; trả { cookie, uri }. */
async function enrolledTeacher(email: string): Promise<{ cookie: string; uri: string }> {
  const { enrollmentCode } = await newTeacher(email);
  const first = cookiesOf(await signIn(email));
  const en = await post("/api/auth/two-factor/enable", { password: PW, enrollmentCode }, first);
  const uri = en.json<{ totpURI: string }>().totpURI;
  const v = await post("/api/auth/two-factor/verify-totp", { code: await totpFrom(uri) }, first);
  return { cookie: cookiesOf(v) || first, uri };
}

describe("accounts (Better Auth)", () => {
  it("stores only an Argon2id hash and refuses self sign-up", async () => {
    await newTeacher("mot@example.test");
    const ctx = await auth.$context;
    const user = await ctx.internalAdapter.findUserByEmail("mot@example.test", { includeAccounts: true });
    expect(user?.accounts[0]?.password?.startsWith("$argon2id$")).toBe(true);
    const up = await post("/api/auth/sign-up/email", { name: "X", email: "x@example.test", password: PW });
    expect(up.statusCode).toBeGreaterThanOrEqual(400);
  });

  it("password-only session cannot use the API until TOTP is enabled; token stays in an httpOnly cookie", async () => {
    await newTeacher("hai@example.test");
    const r = await signIn("hai@example.test");
    expect(r.statusCode).toBe(200);
    expect(r.body).not.toContain("\"token\"");
    expect(String(r.headers["set-cookie"])).toMatch(/HttpOnly/i);
    expect(String(r.headers["set-cookie"])).toMatch(/SameSite=Lax/i);
    const api = await app.inject({ method: "GET", url: "/api/classes", headers: { cookie: cookiesOf(r), origin: ORIGIN } });
    expect(api.statusCode).toBe(401);
  });

  it("with TOTP: password alone issues no session, the code does, and the API opens", async () => {
    const { uri } = await enrolledTeacher("ba@example.test");
    const step1 = await signIn("ba@example.test");
    expect(step1.json()).toMatchObject({ twoFactorRedirect: true });
    const noSession = await app.inject({ method: "GET", url: "/api/classes", headers: { cookie: cookiesOf(step1), origin: ORIGIN } });
    expect(noSession.statusCode).toBe(401);
    const step2 = await post("/api/auth/two-factor/verify-totp", { code: await totpFrom(uri) }, cookiesOf(step1));
    const api = await app.inject({ method: "GET", url: "/api/classes", headers: { cookie: cookiesOf(step2), origin: ORIGIN } });
    expect(api.statusCode).toBe(200);
  });

  it("wrong email and wrong password answer the same", async () => {
    const a = await signIn("khong-co@example.test");
    const b = await signIn("mot@example.test", "sai-mat-khau-hoan-toan");
    expect([a.statusCode, a.json()]).toEqual([b.statusCode, b.json()]);
  });

  it("refuses auth POSTs from a foreign origin (CSRF)", async () => {
    const r = await post("/api/auth/sign-in/email", { email: "mot@example.test", password: PW }, "", "https://evil.example");
    expect(r.statusCode).toBe(403);
  });

  it("changing the password revokes the other sessions", async () => {
    const { cookie, uri } = await enrolledTeacher("bon@example.test");
    const s1 = await signIn("bon@example.test");
    const other = cookiesOf(await post("/api/auth/two-factor/verify-totp", { code: await totpFrom(uri) }, cookiesOf(s1)));
    const ch = await post("/api/auth/change-password", { currentPassword: PW, newPassword: PW + "-moi" }, cookie);
    expect(ch.statusCode).toBe(200);
    const api = await app.inject({ method: "GET", url: "/api/classes", headers: { cookie: other, origin: ORIGIN } });
    expect(api.statusCode).toBe(401);
  });

  it("password alone cannot enrol TOTP (needs the admin's one-time code) nor reach other auth routes", async () => {
    const { enrollmentCode } = await newTeacher("nam@example.test");
    const pre = cookiesOf(await signIn("nam@example.test"));
    const noCode = await post("/api/auth/two-factor/enable", { password: PW }, pre);
    const wrong = await post("/api/auth/two-factor/enable", { password: PW, enrollmentCode: "AAAA-BBBB-CCCC" }, pre);
    expect([noCode.statusCode, wrong.statusCode]).toEqual([403, 403]);
    const list = await app.inject({ method: "GET", url: "/api/auth/list-sessions", headers: { cookie: pre, origin: ORIGIN } });
    expect(list.statusCode).toBe(401);
    const ok = await post("/api/auth/two-factor/enable", { password: PW, enrollmentCode }, pre);
    expect(ok.statusCode).toBe(200);
    const reuse = await post("/api/auth/two-factor/enable", { password: PW, enrollmentCode }, pre);
    expect(reuse.statusCode).toBe(403);
  });

  it("get-session and list-sessions never return tokens, IPs or internal fields", async () => {
    const { cookie } = await enrolledTeacher("sau@example.test");
    for (const url of ["/api/auth/get-session", "/api/auth/list-sessions"]) {
      const r = await app.inject({ method: "GET", url, headers: { cookie, origin: ORIGIN } });
      expect(r.statusCode).toBe(200);
      expect(r.body).not.toMatch(/"(token|ipAddress|userAgent|role|schoolId)"/);
    }
  });

  it("locks the account after repeated wrong passwords, answering like any wrong password", async () => {
    await newTeacher("bay@example.test");
    for (let i = 0; i < 5; i += 1) await signIn("bay@example.test", "sai-mat-khau-lan-" + String(i));
    const right = await signIn("bay@example.test");
    const unknown = await signIn("khong-ton-tai@example.test");
    expect([right.statusCode, right.json()]).toEqual([unknown.statusCode, unknown.json()]);
  });

  it("dot-segment paths cannot reach sign-in around the account lock", async () => {
    await newTeacher("tam@example.test");
    for (let i = 0; i < 5; i += 1) await signIn("tam@example.test", "sai-mat-khau-lan-" + String(i));
    for (const url of ["/api/auth/x/../sign-in/email", "/api/auth/x/%2e%2e/sign-in/email"]) {
      const r = await post(url, { email: "tam@example.test", password: PW });
      expect([401, 404]).toContain(r.statusCode); // bị khoá (route chuẩn) hoặc bị từ chối (đường dẫn chưa chuẩn hoá) — không bao giờ 200
    }
  });

  it("the first platform admin can be bootstrapped once, never twice", async () => {
    const first = await createPlatformAdmin(auth, { name: "Quản Trị", email: "qt@example.test", password: PW }, Date.now());
    expect(first.enrollmentCode).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    await expect(createPlatformAdmin(auth, { name: "Khác", email: "qt2@example.test", password: PW }, Date.now())).rejects.toThrow(/already exists/);
  });
});

describe("uptime monitor on /api/auth/ok", () => {
  it("answers HEAD as well as GET (UptimeRobot sends HEAD; a body on HEAD used to crash with 500)", async () => {
    const get = await app.inject({ method: "GET", url: "/api/auth/ok" });
    expect(get.statusCode, get.body).toBe(200);
    const head = await app.inject({ method: "HEAD", url: "/api/auth/ok" });
    expect(head.statusCode, head.body).toBe(200);
    expect(head.body).toBe("");
    expect((await app.inject({ method: "HEAD", url: "/api/auth/get-session" })).statusCode).toBe(405); // HEAD chỉ cho /ok
  });
});
