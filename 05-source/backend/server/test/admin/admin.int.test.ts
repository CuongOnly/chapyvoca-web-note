/**
 * @file 05-source/backend/server/test/admin/admin.int.test.ts
 * @purpose Console quản trị (spec admin-console): chỉ platform_admin (401/403 cho người khác), cài đặt kiểm theo registry + nhật ký, cài đặt công khai + phiên bản, trường, tạo giáo viên + mã ghi danh
 * @exports -
 * @reuses core/app/build-app, core/auth/better-auth, shared/testing/db
 * @standards CC-13, TS-03 (synthetic data only), SEC-04, ADR-0013
 * @change openspec/changes/add-admin-console
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import type { AuthUser } from "../../src/core/auth/auth-plugin";
import { createAuth } from "../../src/core/auth/better-auth";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";

const ORIGIN = "http://localhost:5173";
const BASE = "http://localhost:8787";
let db: TestDb;
let app: FastifyInstance;
let school = "";

beforeAll(async () => {
  db = await withTestDb();
  school = await db.newSchool("Trường Thử");
  await db.asSuperuser(`insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-1', 'Quản Trị', 'adm@example.test', 'platform_admin', true)`);
  const auth = createAuth({ pool: db.authPool, secret: "test-only-secret-".repeat(3), baseURL: BASE, origins: [ORIGIN], production: false, libraryRateLimit: false });
  const resolve = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> => {
    const h = req.headers["x-test-user"];
    if (h === "admin") return Promise.resolve({ id: "adm-1", schoolId: "", role: "platform_admin" });
    if (h === "teacher") return Promise.resolve({ id: "tea-1", schoolId: school, role: "teacher" });
    return Promise.resolve(null);
  };
  const config = loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN, PUBLIC_URL: BASE });
  app = await buildApp(config, { pool: db.pool, ping: () => ping(db.pool), auth: resolve, authApi: { auth, baseURL: BASE } }, { logger: false });
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });

const as = (who: string) => ({ "x-test-user": who, origin: ORIGIN });
const get = (url: string, who = "admin") => app.inject({ method: "GET", url, headers: as(who) });
const post = (url: string, payload: object, who = "admin") => app.inject({ method: "POST", url, payload, headers: as(who) });

describe("admin console API", () => {
  it("only platform admins: 401 without session, 403 for a teacher", async () => {
    expect((await app.inject({ method: "GET", url: "/api/admin/settings", headers: { origin: ORIGIN } })).statusCode).toBe(401);
    const t = await post("/api/admin/settings/look.defaultLocale", { value: "en" }, "teacher");
    expect(t.statusCode).toBe(403);
    expect(t.json<{ errorKey: string }>().errorKey).toBe("error.forbidden");
  });

  it("validates settings against the registry and the hard caps", async () => {
    const bad = await post("/api/admin/settings/limits.importMaxRows", { value: 999_999 });
    const unknown = await post("/api/admin/settings/look.nope", { value: 1 });
    expect([bad.statusCode, unknown.statusCode]).toEqual([400, 400]);
    expect(bad.json<{ errorKey: string }>().errorKey).toBe("error.setting.invalid");
  });

  it("a saved setting reaches the public settings, bumps the version and is audited", async () => {
    const v0 = (await get("/api/public/version", "")).json<{ settings: number }>().settings;
    expect((await post("/api/admin/settings/look.defaultLocale", { value: "en" })).statusCode).toBe(200);
    const pub = await get("/api/public/settings", "");
    expect(pub.json<{ values: Record<string, unknown> }>().values).toMatchObject({ "look.defaultLocale": "en", "look.englishEnabled": true });
    expect((await get("/api/public/version", "")).json<{ settings: number }>().settings).toBeGreaterThan(v0);
    const audit = (await get("/api/admin/audit")).json<{ entries: { action: string; target: string }[] }>().entries;
    expect(audit[0]).toMatchObject({ action: "setting.set", target: "look.defaultLocale" });
    expect((await post("/api/admin/settings/look.defaultLocale/reset", {})).statusCode).toBe(200);
    expect((await get("/api/public/settings", "")).json<{ values: Record<string, unknown> }>().values["look.defaultLocale"]).toBe("vi");
  });

  it("creates a school and a teacher with a one-time enrollment code", async () => {
    const s = await post("/api/admin/schools", { name: "Trường Hoa Sen" });
    expect(s.statusCode).toBe(201);
    const schoolId = s.json<{ schoolId: string }>().schoolId;
    expect((await get("/api/admin/schools")).json<{ schools: { name: string }[] }>().schools.map((x) => x.name)).toContain("Trường Hoa Sen");
    const t = await post("/api/admin/teachers", { name: "Cô Mai", email: "mai@example.test", password: "mat-khau-thu-nghiem-01", schoolId });
    expect(t.statusCode).toBe(201);
    const body = t.json<{ userId: string; enrollmentCode: string }>();
    expect(body.enrollmentCode).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    expect(t.body).not.toContain("mat-khau");
    const again = await post("/api/admin/teachers/" + body.userId + "/enrollment-code", {});
    expect(again.json<{ enrollmentCode: string }>().enrollmentCode).not.toBe(body.enrollmentCode);
    expect((await post("/api/admin/teachers/khong-co/enrollment-code", {})).statusCode).toBe(404);
  });

  it("a teacher cannot create teachers", async () => {
    const r = await post("/api/admin/teachers", { name: "X", email: "x@example.test", password: "mat-khau-thu-nghiem-01", schoolId: school }, "teacher");
    expect(r.statusCode).toBe(403);
  });

  it("review fixes: unknown school leaves no account, admins cannot be reissued, unknown keys are refused, audit holds ids not emails", async () => {
    const bad = await post("/api/admin/teachers", { name: "Cô Lạc", email: "lac@example.test", password: "mat-khau-thu-nghiem-01", schoolId: "6f1c7a3e-0000-4000-8000-0000000000aa" });
    expect(bad.statusCode).toBe(400);
    const again = await post("/api/admin/teachers", { name: "Cô Lạc", email: "lac@example.test", password: "mat-khau-thu-nghiem-01", schoolId: school });
    expect(again.statusCode).toBe(201); // email trống lại: tài khoản lần trước đã được xoá
    expect((await post("/api/admin/teachers/adm-1/enrollment-code", {})).statusCode).toBe(404);
    expect((await post("/api/admin/settings/look.nope/reset", {})).statusCode).toBe(400);
    const audit = (await get("/api/admin/audit")).body;
    expect(audit).not.toContain("@example.test");
  });
});
