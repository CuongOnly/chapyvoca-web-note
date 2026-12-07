/**
 * @file 05-source/backend/server/test/billing/sepay-sync.int.test.ts
 * @purpose Kiểm thử add-sepay-api-sync: loadSecrets nhận SEPAY_API_ACCESS; khi đơn mua gói hoặc lượt tặng cỏ còn pending mà webhook chưa gọi, GET /api/billing/orders/:code và GET /api/public/gifts/:code chủ động lấy giao dịch từ SePay API (Bearer token) → ghi idempotent → trả paid + mở khoá ngay; lỗi mạng SePay vẫn trả pending an toàn
 * @exports -
 * @reuses core/app/build-app, core/config/secrets, shared/testing/db
 * @standards CC-13, TS-03, SEC-04, SEC-10, ADR-0019
 * @change openspec/changes/add-sepay-api-sync
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import type { AuthUser } from "../../src/core/auth/auth-plugin";
import { invalidateSaleState } from "../../src/core/billing/sale-state";
import type { SepayFetch } from "../../src/core/billing/sepay-verify";
import { loadConfig } from "../../src/core/config/load-config";
import { loadSecrets } from "../../src/core/config/secrets";
import { ping } from "../../src/core/db/pool";

const ORIGIN = "http://localhost:5173";
const KEY = "k".repeat(40);
const TOKEN = "sepay_access_token_test_1234567890";
const BANK = { account: "104883083958", bankCode: "VIETINBANK", accountName: "NGUYEN VAN A" };

let db: TestDb;
let app: FastifyInstance;
let listBody: { readonly transactions: readonly Record<string, unknown>[] } = { transactions: [] };
let failNext = false;
let calls = 0;
let lastAuth = "";

const fakeFetch: SepayFetch = (_url, init) => {
  calls += 1;
  const h = new Headers(init.headers);
  lastAuth = h.get("authorization") ?? "";
  if (failNext) return Promise.resolve(new Response("err", { status: 500 }));
  return Promise.resolve(new Response(JSON.stringify(listBody), { status: 200, headers: { "content-type": "application/json" } }));
};

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into app.site_settings (key, value, updated_by) values ('billing.saleMode', '"open"', 'test')`);
  invalidateSaleState();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role) values ('lrn-s1', 'Học Viên Sync', 'sync@example.test', 'learner')`);
  const resolve = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> => {
    const id = req.headers["x-test-user"];
    return Promise.resolve(typeof id === "string" ? { id, schoolId: "", role: "learner" } : null);
  };
  app = await buildApp(loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN }), {
    pool: db.pool, ping: () => ping(db.pool), auth: resolve, bank: BANK,
    billing: { webhookKey: KEY, pool: db.billingPool, apiToken: TOKEN, allowedIps: [], fetcher: fakeFetch },
  }, { logger: false });
}, 60_000);

afterAll(async () => { await app.close(); await db.close(); });

describe("SePay active API sync (SEPAY_API_ACCESS)", () => {
  it("loads SEPAY_API_ACCESS as fallback when SEPAY_API_TOKEN is unset", () => {
    const base = { DATABASE_URL: "postgresql://u:p@localhost/db", BILLING_DATABASE_URL: "postgresql://b:p@localhost/db", SEPAY_WEBHOOK_KEY: KEY };
    expect(loadSecrets({ ...base, SEPAY_API_ACCESS: TOKEN }).billing?.apiToken).toBe(TOKEN);
    expect(loadSecrets({ ...base, SEPAY_API_TOKEN: "t".repeat(30), SEPAY_API_ACCESS: TOKEN }).billing?.apiToken).toBe("t".repeat(30));
  });

  it("syncs incoming SEVQR order and gift from SePay transactions/list without webhook and unlocks access immediately", async () => {
    const learner = { "x-test-user": "lrn-s1", origin: ORIGIN };
    const order = (await app.inject({ method: "POST", url: "/api/billing/orders", payload: { plan: "m1" }, headers: learner })).json<{ code: string; amountVnd: number }>();
    const gift = (await app.inject({ method: "POST", url: "/api/public/gifts", headers: { origin: ORIGIN } })).json<{ code: string }>();

    listBody = {
      transactions: [
        { id: "888001", bank_brand_name: "VietinBank", account_number: BANK.account, transaction_date: "2026-12-07 12:00:00", amount_in: `${String(order.amountVnd)}.00`, amount_out: "0.00", transaction_content: `SEVQR ${order.code}`, reference_number: "FT888", code: null },
        { id: "888002", bank_brand_name: "VietinBank", account_number: BANK.account, transaction_date: "2026-12-07 12:01:00", amount_in: "50000.00", amount_out: "0.00", transaction_content: `SEVQR ${gift.code}`, reference_number: "FT889", code: null },
      ],
    };

    const checked = await app.inject({ method: "GET", url: `/api/billing/orders/${order.code}`, headers: learner });
    expect(checked.statusCode).toBe(200);
    expect(checked.json()).toMatchObject({ code: order.code, status: "paid" });
    expect(lastAuth).toBe("Bearer " + TOKEN);
    expect(calls).toBe(1);

    const access = (await app.inject({ method: "GET", url: "/api/billing/access", headers: learner })).json<{ active: boolean }>();
    expect(access.active).toBe(true);

    const giftStatus = (await app.inject({ method: "GET", url: `/api/public/gifts/${gift.code}`, headers: { origin: ORIGIN } })).json<{ status: string; amountVnd: number }>();
    expect(giftStatus).toEqual({ status: "paid", amountVnd: 50000 });
    expect(calls).toBe(1); // đã ghi cả hai trong một lượt sync và giãn cách 5s nên không gọi lại SePay
  });

  it("returns pending safely when SePay API fails", async () => {
    failNext = true;
    const gift = (await app.inject({ method: "POST", url: "/api/public/gifts", headers: { origin: ORIGIN } })).json<{ code: string }>();
    const res = await app.inject({ method: "GET", url: `/api/public/gifts/${gift.code}`, headers: { origin: ORIGIN } });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: "pending", amountVnd: null });
    failNext = false;
  });
});
