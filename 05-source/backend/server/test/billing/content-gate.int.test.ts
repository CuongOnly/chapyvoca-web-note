/**
 * @file 05-source/backend/server/test/billing/content-gate.int.test.ts
 * @purpose Khoá nội dung HSK 3+ ở máy chủ (add-paywall): khách / học viên chưa mua chỉ nhận 5 bài đầu (chi tiết từ chỉ của các từ đó), cấp mở (HSK 1–2) và tên tệp lạ → 404; quản trị bật "Miễn phí" → học viên nhận đủ gói và quyền dùng báo unlocked; tắt lại → về bản xem trước; giá lần đầu 49k hiện trong bảng giá + đơn
 * @exports -
 * @reuses core/app/build-app, shared/testing/db
 * @standards CC-13, TS-03 (dữ liệu giả), SEC-04, ADR-0019
 * @change openspec/changes/add-paywall
 */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { AuthUser } from "../../src/core/auth/auth-plugin";
import { buildApp } from "../../src/core/app/build-app";
import { invalidateSaleState } from "../../src/core/billing/sale-state";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";

const ORIGIN = "http://localhost:5173";
const BANK = { account: "0123456789", bankCode: "MBBank", accountName: "NGUYEN VAN A" };
const LESSONS = 8;
const PER_LESSON = 4;
let db: TestDb;
let app: FastifyInstance;
let dir: string;

/** Thư mục gói giả: chỉ mục từ vựng HSK 3 (8 bài × 4 từ), chi tiết, ngữ pháp HSK 3 và HSK 1. */
function fakePacks(): string {
  const d = mkdtempSync(join(tmpdir(), "zh-packs-"));
  const words = Array.from({ length: LESSONS * PER_LESSON }, (_, i) => [i + 1, "字", "zì", "Tự", "chữ", "Danh từ", `Bài ${String(Math.floor(i / PER_LESSON) + 1)}`]);
  writeFileSync(join(d, "vocab-tu_vung_mau-3.json"), JSON.stringify({ v: 1, kind: "vocab-index", deck: "tu_vung_mau", level: "3", rows: words }));
  writeFileSync(join(d, "vocab-tu_vung_mau-3-d0.json"), JSON.stringify({ v: 1, kind: "vocab-detail", deck: "tu_vung_mau", level: "3", part: 0, rows: words.map((w) => [w[0], "ví dụ", "cách dùng"]) }));
  const grammar = Array.from({ length: 9 }, (_, i) => [i + 1, "Cấu trúc", "Giải thích", "Ví dụ"]);
  writeFileSync(join(d, "grammar-3.json"), JSON.stringify({ v: 1, kind: "grammar", level: "3", rows: grammar }));
  writeFileSync(join(d, "grammar-1.json"), JSON.stringify({ v: 1, kind: "grammar", level: "1", rows: grammar }));
  return d;
}

beforeAll(async () => {
  dir = fakePacks();
  db = await withTestDb();
  await db.asSuperuser(`insert into app.site_settings (key, value, updated_by) values ('billing.saleMode', '"open"', 'test')`); // luồng ĐANG BÁN gói (add-launch-access: mặc định là hẹn ngày)
  invalidateSaleState();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role) values ('lrn-g1', 'Học Viên Gate', 'g1@example.test', 'learner')`);
  await db.asSuperuser(`insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-g', 'Quản Trị', 'admg@example.test', 'platform_admin', true)`);
  const resolve = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> => {
    const id = req.headers["x-test-user"];
    const role = req.headers["x-test-role"] === "platform_admin" ? "platform_admin" : "learner";
    return Promise.resolve(typeof id === "string" ? { id, schoolId: "", role } : null);
  };
  app = await buildApp(loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN }), { pool: db.pool, ping: () => ping(db.pool), auth: resolve, bank: BANK, zhPacksDir: dir }, { logger: false });
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); rmSync(dir, { recursive: true, force: true }); });

const learner = { "x-test-user": "lrn-g1", origin: ORIGIN };
const admin = { "x-test-user": "adm-g", "x-test-role": "platform_admin", origin: ORIGIN };
type Pack = { readonly preview: boolean; readonly rows: readonly (readonly unknown[])[] };
const pack = async (file: string, headers: Record<string, string> = {}) => app.inject({ method: "GET", url: `/api/learn/packs/${file}`, headers });

describe("content gate", () => {
  it("serves only the first five lessons to guests and learners without a plan", async () => {
    for (const h of [{}, learner]) {
      const index = (await pack("vocab-tu_vung_mau-3.json", h)).json<Pack>();
      expect(index.preview).toBe(true);
      expect(new Set(index.rows.map((r) => r[6])).size).toBe(5);
      expect((await pack("vocab-tu_vung_mau-3-d0.json", h)).json<Pack>().rows).toHaveLength(5 * PER_LESSON);
      expect((await pack("grammar-3.json", h)).json<Pack>().rows).toHaveLength(5);
    }
    expect((await pack("vocab-tu_vung_mau-3.json", learner)).headers["cache-control"]).toBe("no-store");
  });

  it("does not serve open levels, odd names or missing files", async () => {
    expect((await pack("grammar-1.json")).statusCode).toBe(404);
    expect((await pack("lexicon.json")).statusCode).toBe(404);
    expect((await pack("..%2Fmanifest.json")).statusCode).toBe(400);
    expect((await pack("grammar-4.json")).statusCode).toBe(404);
  });

  it("opens the whole pack for a free account and closes it again", async () => {
    const on = await app.inject({ method: "POST", url: "/api/admin/free-access", headers: admin, payload: { user: "lrn-g1", on: true, reason: "Bạn của chủ dự án" } });
    expect(on.json()).toEqual({ free: true });
    expect((await app.inject({ method: "POST", url: "/api/admin/free-access", headers: learner, payload: { user: "lrn-g1", on: true, reason: "tự bật" } })).statusCode).toBe(403);
    expect((await pack("vocab-tu_vung_mau-3.json", learner)).json<Pack>()).toMatchObject({ preview: false });
    expect((await pack("vocab-tu_vung_mau-3.json", learner)).json<Pack>().rows).toHaveLength(LESSONS * PER_LESSON);
    expect((await app.inject({ method: "GET", url: "/api/billing/access", headers: learner })).json()).toMatchObject({ free: true, unlocked: true, active: false, firstPurchase: true });
    const users = (await app.inject({ method: "GET", url: "/api/admin/users", headers: admin })).json<{ users: { key: string; free: boolean }[] }>();
    expect(users.users.find((u) => u.key === "lrn-g1")?.free).toBe(true);
    await app.inject({ method: "POST", url: "/api/admin/free-access", headers: admin, payload: { user: "lrn-g1", on: false, reason: "" } });
    expect((await pack("grammar-3.json", learner)).json<Pack>()).toMatchObject({ preview: true });
  });

  it("shows and charges 62,300 for one month to everyone (30% off, no first price)", async () => {
    const plans = (await app.inject({ method: "GET", url: "/api/billing/plans" })).json<{ plans: { code: string; firstPriceVnd: number | null }[] }>().plans;
    expect(plans.find((p) => p.code === "m1")?.firstPriceVnd).toBeNull();
    expect(plans.find((p) => p.code === "m3")?.firstPriceVnd).toBeNull();
    const order = (await app.inject({ method: "POST", url: "/api/billing/orders", headers: learner, payload: { plan: "m1" } })).json<{ amountVnd: number; qrUrl: string }>();
    expect(order.amountVnd).toBe(62300);
    expect(new URL(order.qrUrl).searchParams.get("amount")).toBe("62300");
  });
});
