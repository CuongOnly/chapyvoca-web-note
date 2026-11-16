/**
 * @file 05-source/backend/server/test/billing/sepay-webhook.int.test.ts
 * @purpose Webhook SePay (ADR-0019, harden-billing): thiếu/sai khoá → 401, lách bằng ?/%2D/… → không ghi; đúng khoá + SePay xác nhận → 200 và mở gói một lần dù gửi lại; ghi THEO DỮ LIỆU SePay (tráo mã/số tiền vô hiệu); id SePay chưa biết → 503; giao dịch không có tiền → 403; API SePay lỗi → 503 không ghi; IP ngoài danh sách → 403; chưa cấu hình → 503; ghi bằng pool classplay_billing (pool app bị CSDL từ chối)
 * @exports -
 * @reuses core/app/build-app, shared/testing/db
 * @standards CC-13, TS-03 (dữ liệu giả, khoá giả), SEC-04, SEC-10, SEC-13
 * @change openspec/changes/harden-billing
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { BillingDeps } from "../../src/core/app/app-deps";
import { buildApp } from "../../src/core/app/build-app";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";
import { parseVnd } from "../../src/core/billing/sepay-verify";

const KEY = "k".repeat(40); // khoá giả
const TOKEN = "t".repeat(24); // mã API giả
const URL_ = "/api/billing/sepay-webhook";
const code = "CVTEST0001";
let db: TestDb;
let app: FastifyInstance;
let sepayDown = false;

/** SePay giả: chỉ biết các giao dịch id 77xxx (89 000đ vào, mã CVTEST0001); 7799x = giao dịch không có tiền. */
const fakeSepay = (url: string): Promise<Response> => {
  if (sepayDown) return Promise.reject(new Error("timeout"));
  const id = url.split("/").at(-1) ?? "";
  if (!id.startsWith("77")) return Promise.resolve(new Response("{}", { status: 404 }));
  const amountIn = id.startsWith("7799") ? "0.00" : "89000.00";
  const body = { status: 200, transaction: { id, bank_brand_name: "MBBank", transaction_date: "2026-11-15 10:00:00", account_number: "0000000000", amount_in: amountIn, amount_out: "0.00", transaction_content: code + " chuyen tien", reference_number: "FT0001", code } };
  return Promise.resolve(new Response(JSON.stringify(body), { status: 200 }));
};

const appWith = async (billing: Partial<BillingDeps> | null): Promise<FastifyInstance> => buildApp(
  loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: "http://localhost:5173" }),
  { pool: db.pool, ping: () => ping(db.pool), auth: () => Promise.resolve(null),
    billing: billing === null ? null : { webhookKey: KEY, pool: db.billingPool, apiToken: TOKEN, allowedIps: [], fetcher: fakeSepay, ...billing } },
  { logger: false });

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role) values ('lrn-w', 'Học Viên', 'hvw@example.test', 'learner')`);
  await db.asSuperuser(`insert into app.billing_orders (code, user_id, plan_code, months, amount_vnd, pay_by) values ($1, 'lrn-w', 'm1', 1, 89000, now() + interval '1 day')`, [code]);
  await db.asSuperuser(`insert into auth."user" (id, name, email, role) values ('lrn-x', 'Kẻ Gian', 'x@example.test', 'learner')`);
  await db.asSuperuser(`insert into app.billing_orders (code, user_id, plan_code, months, amount_vnd, pay_by) values ('CVTEST0002', 'lrn-x', 'm1', 1, 1000, now() + interval '1 day')`);
  app = await appWith({});
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });

const tx = (id: number, amount: number, content = code + " chuyen tien", txCode = code) => ({ id, gateway: "MBBank", transactionDate: "2026-11-15 10:00:00", accountNumber: "0000000000", code: txCode, content, transferType: "in", transferAmount: amount, accumulated: 1, subAccount: null, referenceCode: "FT0001", description: "TEST" });
const post = (body: ReturnType<typeof tx>, auth?: string, on = app) => on.inject({ method: "POST", url: URL_, payload: body, headers: auth === undefined ? {} : { authorization: auth } });
const ok = "Apikey " + KEY;
/** Không có giao dịch SePay id này trong sổ (lỗi SQL nếu có). */
const notRecorded = (id: number) => db.asSuperuser(`do $$ begin if exists (select 1 from app.bank_transactions where provider_id = ${String(id)}) then raise exception 'recorded'; end if; end $$`);

describe("SePay webhook", () => {
  it("refuses a missing or wrong key", async () => {
    expect((await post(tx(1, 89000))).statusCode).toBe(401);
    expect((await post(tx(1, 89000), "Apikey wrong")).statusCode).toBe(401);
    expect((await post(tx(1, 89000), KEY)).statusCode).toBe(401);
  });

  it("cannot skip the key with a query string, trailing slash, case or encoding", async () => {
    for (const url of [URL_ + "?", URL_ + "?&", URL_ + "?x=1", URL_ + "/", URL_.toUpperCase(), URL_.replace("sepay-webhook", "sepay%2Dwebhook")]) {
      const r = await app.inject({ method: "POST", url, payload: tx(77009, 89000), headers: { origin: "http://localhost:5173" } });
      expect([401, 404]).toContain(r.statusCode);
    }
    await expect(notRecorded(77009)).resolves.toBeUndefined();
  });

  it("records a SePay-confirmed payment and unlocks once even when resent", async () => {
    const first = await post(tx(77001, 89000), ok);
    expect(first.statusCode).toBe(200);
    expect(first.json()).toEqual({ success: true });
    expect((await post(tx(77001, 89000), ok)).json()).toEqual({ success: true });
    await expect(db.asSuperuser(`do $$ begin if (select count(*) from app.access_periods where user_id = 'lrn-w') <> 1 then raise exception 'not exactly one period'; end if; end $$`)).resolves.toBeUndefined();
  });

  it("records what SePay says, not what the webhook body claims (leaked key cannot swap code or amount)", async () => {
    expect((await post(tx(77002, 1000, "CVTEST0002 chuyen tien", "CVTEST0002"), ok)).statusCode).toBe(200);
    await expect(db.asSuperuser(`do $$ begin
      if (select amount_vnd from app.bank_transactions where provider_id = 77002) <> 89000 then raise exception 'amount from webhook'; end if;
      if (select code from app.bank_transactions where provider_id = 77002) <> 'CVTEST0001' then raise exception 'code from webhook'; end if;
      if exists (select 1 from app.access_periods where user_id = 'lrn-x') then raise exception 'swapped code unlocked'; end if;
    end $$`)).resolves.toBeUndefined();
  });

  it("an id SePay does not know yet gets 503 (resend later) and nothing is recorded", async () => {
    expect((await post(tx(99001, 89000), ok)).statusCode).toBe(503);
    await expect(notRecorded(99001)).resolves.toBeUndefined();
  });

  it("refuses a SePay transaction that moves no money", async () => {
    expect((await post(tx(77991, 89000), ok)).statusCode).toBe(403);
    await expect(notRecorded(77991)).resolves.toBeUndefined();
  });

  it("answers 503 and records nothing when the SePay API is down (SePay will resend)", async () => {
    sepayDown = true;
    expect((await post(tx(77004, 89000), ok)).statusCode).toBe(503);
    sepayDown = false;
    await expect(notRecorded(77004)).resolves.toBeUndefined();
  });

  it("refuses a fractional amount", async () => {
    expect((await post(tx(77005, 1000.5), ok)).statusCode).toBe(400);
  });

  it("refuses sources outside the SePay IP list when one is set", async () => {
    const strict = await appWith({ allowedIps: ["172.236.138.20"] });
    expect((await post(tx(77006, 89000), ok, strict)).statusCode).toBe(403);
    await strict.close();
  });

  it("answers 503 when billing is not configured", async () => {
    const off = await appWith(null);
    expect((await post(tx(77007, 89000), ok, off)).statusCode).toBe(503);
    await off.close();
  });

  it("the general app role cannot record payments", async () => {
    const wrongPool = await appWith({ pool: db.pool });
    expect((await post(tx(77008, 89000), ok, wrongPool)).statusCode).toBeGreaterThanOrEqual(400);
    await wrongPool.close();
    await expect(notRecorded(77008)).resolves.toBeUndefined();
  });
});

describe("parseVnd", () => {
  it("accepts exact integer amounts only", () => {
    expect([parseVnd("89000.00"), parseVnd("89000"), parseVnd(89000), parseVnd("0.00")]).toEqual([89000, 89000, 89000, 0]);
    for (const bad of ["89000.5", "89000.", "1e5", "-1", "", "12.3.4", " 1", "1000000000000.00"]) expect(parseVnd(bad)).toBeNull();
  });
});
