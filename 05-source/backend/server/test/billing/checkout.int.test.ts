/**
 * @file 05-source/backend/server/test/billing/checkout.int.test.ts
 * @purpose Mua gói đầu-cuối ở server (add-paywall): xem 5 gói đúng giá → học viên tạo đơn lần đầu (mã CV…, giá ưu đãi 49k, ảnh VietQR có số tài khoản + mã) → đơn "pending" → SePay báo tiền → "paid" → quyền dùng còn hạn tới đúng ngày cuối; học viên khác không xem được đơn; chưa đăng nhập → 401; chưa cấu hình tài khoản nhận tiền → 503
 * @exports -
 * @reuses core/app/build-app, shared/testing/db
 * @standards CC-13, TS-03 (dữ liệu giả), SEC-04, ADR-0019
 * @change openspec/changes/add-paywall
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { AuthUser } from "../../src/core/auth/auth-plugin";
import { buildApp } from "../../src/core/app/build-app";
import { invalidateSaleState } from "../../src/core/billing/sale-state";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";

const ORIGIN = "http://localhost:5173";
const KEY = "k".repeat(40); // khoá giả
const BANK = { account: "0123456789", bankCode: "MBBank", accountName: "NGUYEN VAN A" };
let db: TestDb;
let app: FastifyInstance;

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into app.site_settings (key, value, updated_by) values ('billing.saleMode', '"open"', 'test')`); // luồng ĐANG BÁN gói (add-launch-access: mặc định là hẹn ngày)
  invalidateSaleState();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role) values ('lrn-c1', 'Học Viên A', 'a@example.test', 'learner'), ('lrn-c2', 'Học Viên B', 'b@example.test', 'learner')`);
  const resolve = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> => {
    const id = req.headers["x-test-user"];
    return Promise.resolve(typeof id === "string" ? { id, schoolId: "", role: "learner" } : null);
  };
  app = await buildApp(loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN }),
    { pool: db.pool, ping: () => ping(db.pool), auth: resolve, bank: BANK, billing: { webhookKey: KEY, pool: db.billingPool, apiToken: null, allowedIps: [] } }, { logger: false });
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });

const as = (id: string) => ({ "x-test-user": id, origin: ORIGIN });
const vnDay = (monthsAhead: number): string => {
  const now = new Date(Date.now() + 7 * 3_600_000); // giờ Việt Nam (UTC+7, không đổi giờ)
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + monthsAhead, now.getUTCDate()));
  const last = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + monthsAhead + 1, 0)).getUTCDate();
  if (now.getUTCDate() > last) d.setUTCDate(0); // tháng ngắn: lùi về ngày cuối tháng (như PostgreSQL)
  return d.toISOString().slice(0, 10);
};

describe("checkout", () => {
  it("lists the five plans with exact prices", async () => {
    const r = await app.inject({ method: "GET", url: "/api/billing/plans" });
    expect(r.json<{ plans: { code: string; priceVnd: number; perMonthVnd: number }[] }>().plans.map((p) => [p.code, p.priceVnd, p.perMonthVnd]))
      .toEqual([["m1", 62300, 62300], ["m3", 160000, 53333], ["m6", 267000, 44500], ["y1", 427000, 35583], ["y3", 961000, 26694]]);
  });

  it("creates an order, gets paid by the webhook and opens access to the exact last day", async () => {
    expect((await app.inject({ method: "POST", url: "/api/billing/orders", payload: { plan: "m1" }, headers: { origin: ORIGIN } })).statusCode).toBe(401);
    const created = await app.inject({ method: "POST", url: "/api/billing/orders", payload: { plan: "m1" }, headers: as("lrn-c1") });
    expect(created.statusCode).toBe(200);
    const o = created.json<{ code: string; amountVnd: number; qrUrl: string; bank: typeof BANK }>();
    expect(o.code).toMatch(/^CV[0-9A-HJKMNP-TV-Z]{8}$/);
    expect(o.amountVnd).toBe(62300); // gói 1 tháng: 62.300 ₫ (giảm 30% từ 89.000 ₫, V0013) cho mọi học viên
    expect(o.bank).toEqual(BANK);
    expect(new URL(o.qrUrl).searchParams.get("des")).toBe(`SEVQR ${o.code}`);
    expect(new URL(o.qrUrl).searchParams.get("amount")).toBe("62300");
    expect((await app.inject({ method: "GET", url: `/api/billing/orders/${o.code}`, headers: as("lrn-c1") })).json()).toMatchObject({ status: "pending" });
    expect((await app.inject({ method: "GET", url: `/api/billing/orders/${o.code}`, headers: as("lrn-c2") })).statusCode).toBe(404);
    const paid = await app.inject({ method: "POST", url: "/api/billing/sepay-webhook", headers: { authorization: "Apikey " + KEY },
      payload: { id: 555001, gateway: "VietinBank", transactionDate: "2026-11-15 10:00:00", accountNumber: BANK.account, code: null, content: `SEVQR ${o.code}`, transferType: "in", transferAmount: 62300, referenceCode: "FT1", description: "TEST" } });
    expect(paid.statusCode).toBe(200);
    expect((await app.inject({ method: "GET", url: `/api/billing/orders/${o.code}`, headers: as("lrn-c1") })).json()).toMatchObject({ status: "paid" });
    const access = (await app.inject({ method: "GET", url: "/api/billing/access", headers: as("lrn-c1") })).json<{ active: boolean; lastDay: string; daysLeft: number }>();
    expect(access.active).toBe(true);
    expect(access.lastDay).toBe(vnDay(1));
    expect(access.daysLeft).toBeGreaterThanOrEqual(28);
    expect((await app.inject({ method: "GET", url: "/api/billing/access", headers: as("lrn-c2") })).json()).toMatchObject({ active: false, lastDay: null, daysLeft: 0 });
  });

  it("answers 503 for orders when no receiving account is configured", async () => {
    const off = await buildApp(loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN }),
      { pool: db.pool, ping: () => ping(db.pool), auth: () => Promise.resolve({ id: "lrn-c2", schoolId: "", role: "learner" }) }, { logger: false });
    expect((await off.inject({ method: "POST", url: "/api/billing/orders", payload: { plan: "m1" }, headers: { origin: ORIGIN } })).statusCode).toBe(503);
    await off.close();
  });
});
