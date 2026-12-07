/**
 * @file 05-source/backend/server/test/billing/launch-access.int.test.ts
 * @purpose Spec add-launch-access qua HTTP: chưa mở bán (quản trị đặt "free"; mặc định nay là mở bán ngay) → khách + học viên nhận ĐỦ gói HSK 3+, mở khoá = true, không tạo đơn được; quản trị bật "mở bán ngay" → khách quay về bản xem trước. Tặng Chapy bó cỏ: khách tạo lượt tặng (QR không kèm số tiền), webhook nhận số tiền bất kỳ → "đã nhận" đúng số tiền; đánh giá 5 sao (khách + học viên), quản trị xem cả hai; học viên nhắn thẳng đội ChapyVoca → cuộc "cần người" trong hộp thư quản trị
 * @exports -
 * @reuses core/app/build-app, core/billing/sale-state, shared/testing/db
 * @standards CC-13, TS-03 (dữ liệu giả), SEC-04, ADR-0019
 * @change openspec/changes/add-launch-access
 */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import type { AuthUser } from "../../src/core/auth/auth-plugin";
import { invalidateSaleState } from "../../src/core/billing/sale-state";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";

const ORIGIN = "http://localhost:5173";
const BANK = { account: "0123456789", bankCode: "MBBank", accountName: "NGUYEN VAN A" };
const KEY = "k".repeat(40); // khoá giả
const GRAMMAR_ROWS = 9;
let db: TestDb;
let app: FastifyInstance;
let dir: string;

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "zh-launch-"));
  writeFileSync(join(dir, "grammar-3.json"), JSON.stringify({ v: 1, kind: "grammar", level: "3", rows: Array.from({ length: GRAMMAR_ROWS }, (_, i) => [i + 1, "Cấu trúc", "Giải thích", "Ví dụ"]) }));
  db = await withTestDb();
  invalidateSaleState();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role) values ('lrn-l1', 'Học Viên Lá', 'l1@example.test', 'learner')`);
  await db.asSuperuser(`insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-l', 'Quản Trị', 'adml@example.test', 'platform_admin', true)`);
  const resolve = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> => {
    const id = req.headers["x-test-user"];
    const role = req.headers["x-test-role"] === "platform_admin" ? "platform_admin" : "learner";
    return Promise.resolve(typeof id === "string" ? { id, schoolId: "", role } : null);
  };
  app = await buildApp(loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN }),
    { pool: db.pool, ping: () => ping(db.pool), auth: resolve, bank: BANK, zhPacksDir: dir, billing: { webhookKey: KEY, pool: db.billingPool, apiToken: null, allowedIps: [] } }, { logger: false });
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); rmSync(dir, { recursive: true, force: true }); });

const learner = { "x-test-user": "lrn-l1", origin: ORIGIN };
const admin = { "x-test-user": "adm-l", "x-test-role": "platform_admin", origin: ORIGIN };
const guest = { origin: ORIGIN };
type Pack = { readonly preview: boolean; readonly rows: readonly unknown[] };

describe("launch access", () => {
  it("before sales open signed-in learners get full HSK 3+ packs, guests only the preview, and no order can be made", async () => {
    expect((await app.inject({ method: "POST", url: "/api/admin/settings/billing.saleMode", headers: admin, payload: { value: "free" } })).statusCode).toBeLessThan(300); // mặc định nay là "open" (2026-11-28) → đặt rõ giai đoạn chưa bán
    const full = (await app.inject({ method: "GET", url: "/api/learn/packs/grammar-3.json", headers: learner })).json<Pack>();
    expect(full).toMatchObject({ preview: false });
    expect(full.rows).toHaveLength(GRAMMAR_ROWS);
    expect((await app.inject({ method: "GET", url: "/api/learn/packs/grammar-3.json", headers: guest })).json<Pack>().preview).toBe(true); // muốn học thì đăng nhập
    expect((await app.inject({ method: "GET", url: "/api/billing/access", headers: learner })).json()).toMatchObject({ unlocked: true });
    expect((await app.inject({ method: "POST", url: "/api/billing/orders", headers: learner, payload: { plan: "m1" } })).statusCode).toBe(403);
  });

  it("opening sales now brings learners without a plan back to the preview", async () => {
    expect((await app.inject({ method: "POST", url: "/api/admin/settings/billing.saleMode", headers: admin, payload: { value: "open" } })).statusCode).toBeLessThan(300);
    expect((await app.inject({ method: "GET", url: "/api/learn/packs/grammar-3.json", headers: learner })).json<Pack>().preview).toBe(true);
    await app.inject({ method: "POST", url: "/api/admin/settings/billing.saleMode", headers: admin, payload: { value: "free" } });
    expect((await app.inject({ method: "GET", url: "/api/learn/packs/grammar-3.json", headers: learner })).json<Pack>().preview).toBe(false);
  });

  it("a guest gifts Chapy grass of any amount; the admin sees it with ratings", async () => {
    const created = await app.inject({ method: "POST", url: "/api/public/gifts", headers: guest });
    expect(created.statusCode, created.body).toBe(200);
    const gift = created.json<{ code: string; qrUrl: string }>();
    expect(gift.code).toMatch(/^CG[0-9A-Z]{8}$/);
    expect(new URL(gift.qrUrl).searchParams.has("amount")).toBe(false);
    expect(new URL(gift.qrUrl).searchParams.get("des")).toBe(`SEVQR ${gift.code}`);
    const paid = await app.inject({ method: "POST", url: "/api/billing/sepay-webhook", headers: { authorization: "Apikey " + KEY },
      payload: { id: 777001, gateway: "VietinBank", transactionDate: "2026-11-19 10:00:00", accountNumber: BANK.account, content: `SEVQR ${gift.code}`, transferType: "in", transferAmount: 12345, referenceCode: "FT9", description: "TEST" } });
    expect(paid.statusCode).toBe(200);
    expect((await app.inject({ method: "GET", url: `/api/public/gifts/${gift.code}`, headers: guest })).json()).toEqual({ status: "paid", amountVnd: 12345 });
    expect((await app.inject({ method: "POST", url: "/api/public/ratings", headers: guest, payload: { stars: 5, comment: "Chapy dễ thương", context: "gift" } })).statusCode).toBe(200);
    expect((await app.inject({ method: "POST", url: "/api/public/ratings", headers: learner, payload: { stars: 4, comment: "", context: "section:review" } })).statusCode).toBe(200);
    expect((await app.inject({ method: "POST", url: "/api/public/ratings", headers: guest, payload: { stars: 9, comment: "", context: "x" } })).statusCode).toBe(400);
    const fb = (await app.inject({ method: "GET", url: "/api/admin/feedback", headers: admin })).json<{ stats: { count: number; average: number }; giftTotalVnd: number; ratings: { learner: string | null }[] }>();
    expect(fb.stats).toMatchObject({ count: 2, average: 4.5 });
    expect(fb.giftTotalVnd).toBe(12345);
    expect(fb.ratings.map((r) => r.learner)).toEqual(["Học Viên Lá", null]);
    expect((await app.inject({ method: "GET", url: "/api/admin/feedback", headers: learner })).statusCode).toBe(403);
  });

  it("a learner messages the team directly; the thread waits for a human in the admin inbox", async () => {
    const sent = (await app.inject({ method: "POST", url: "/api/learner/support/messages", headers: learner, payload: { threadId: null, message: "Cho mình hỏi về gói học" } })).json<{ threadId: string }>();
    const inbox = (await app.inject({ method: "GET", url: "/api/admin/support?status=needs_human", headers: admin })).json<{ threads: { id: string; unread: boolean }[] }>();
    expect(inbox.threads.find((x) => x.id === sent.threadId)).toMatchObject({ unread: true });
  });
});
