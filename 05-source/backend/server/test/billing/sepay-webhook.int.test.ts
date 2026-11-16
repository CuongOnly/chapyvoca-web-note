/**
 * @file 05-source/backend/server/test/billing/sepay-webhook.int.test.ts
 * @purpose Webhook SePay (ADR-0019): thiếu/sai khoá → 401, chưa cấu hình → 503, đúng khoá (không Origin) → 200 {success:true} và mở gói; gửi lại cùng id → vẫn 200, chỉ một khoảng dùng; số tiền lẻ → 400 (log yêu cầu không chứa header — core/observability/logger)
 * @exports -
 * @reuses core/app/build-app, shared/testing/db
 * @standards CC-13, TS-03 (dữ liệu giả, khoá giả), SEC-10, SEC-13
 * @change openspec/changes/add-paywall
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";

const KEY = "k".repeat(40); // khoá giả
const URL_ = "/api/billing/sepay-webhook";
let db: TestDb;
let app: FastifyInstance;
const code = "CVTEST0001";
const CODE = code;

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role) values ('lrn-w', 'Học Viên', 'hvw@example.test', 'learner')`);
  await db.asSuperuser(`insert into app.billing_orders (code, user_id, plan_code, months, amount_vnd, pay_by) values ($1, 'lrn-w', 'm1', 1, 89000, now() + interval '1 day')`, [CODE]);
  app = await buildApp(loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: "http://localhost:5173" }),
    { pool: db.pool, ping: () => ping(db.pool), auth: () => Promise.resolve(null), billing: { webhookKey: KEY } }, { logger: false });
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });

const tx = (id: number, amount: number) => ({ id, gateway: "MBBank", transactionDate: "2026-11-15 10:00:00", accountNumber: "0000000000", code, content: code + " chuyen tien", transferType: "in", transferAmount: amount, accumulated: 1, subAccount: null, referenceCode: "FT0001", description: "TEST" });
const post = (body: ReturnType<typeof tx>, auth?: string) => app.inject({ method: "POST", url: URL_, payload: body, headers: auth === undefined ? {} : { authorization: auth } });

describe("SePay webhook", () => {
  it("refuses a missing or wrong key", async () => {
    expect((await post(tx(1, 89000))).statusCode).toBe(401);
    expect((await post(tx(1, 89000), "Apikey wrong")).statusCode).toBe(401);
    expect((await post(tx(1, 89000), KEY)).statusCode).toBe(401);
  });

  it("cannot skip the key with a query string, trailing slash or a forged Origin", async () => {
    for (const url of [URL_ + "?", URL_ + "?&", URL_ + "?x=1", URL_ + "/", URL_.toUpperCase(), URL_.replace("sepay-webhook", "sepay%2Dwebhook")]) {
      const r = await app.inject({ method: "POST", url, payload: tx(88001, 89000), headers: { origin: "http://localhost:5173" } });
      expect([401, 404]).toContain(r.statusCode);
    }
    await expect(db.asSuperuser(`do $$ begin if exists (select 1 from app.bank_transactions where provider_id = 88001) then raise exception 'forged'; end if; end $$`)).resolves.toBeUndefined();
  });

  it("records a payment without an Origin header and unlocks once even when resent", async () => {
    const first = await post(tx(77001, 89000), "Apikey " + KEY);
    expect(first.statusCode).toBe(200);
    expect(first.json()).toEqual({ success: true });
    expect((await post(tx(77001, 89000), "Apikey " + KEY)).json()).toEqual({ success: true });
    await expect(db.asSuperuser(`do $$ begin if (select count(*) from app.access_periods where user_id = 'lrn-w') <> 1 then raise exception 'not exactly one period'; end if; end $$`)).resolves.toBeUndefined();
  });

  it("refuses a fractional amount", async () => {
    expect((await post(tx(77002, 1000.5), "Apikey " + KEY)).statusCode).toBe(400);
  });

  it("answers 503 when billing is not configured", async () => {
    const off = await buildApp(loadConfig({ NODE_ENV: "test" }), { pool: db.pool, ping: () => ping(db.pool), auth: () => Promise.resolve(null) }, { logger: false });
    expect((await off.inject({ method: "POST", url: URL_, payload: tx(77003, 1), headers: { authorization: "Apikey " + KEY } })).statusCode).toBe(503);
    await off.close();
  });
});
