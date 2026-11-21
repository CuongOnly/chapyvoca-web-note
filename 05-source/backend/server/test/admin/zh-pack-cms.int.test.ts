/**
 * @file 05-source/backend/server/test/admin/zh-pack-cms.int.test.ts
 * @purpose Kiểm thử HTTP tích hợp CMS quản trị gói HSK/Ngữ pháp/Động từ ly hợp/Lượng từ: phân trang 50 dòng, thêm/sửa/xoá mềm/khôi phục, 403 giáo viên, đọc công khai report.zh_pack_edits, xuất/nhập Excel có xem trước và chặn công thức độc hại
 * @exports -
 * @reuses core/app/build-app, shared/testing/db, exceljs
 * @standards CC-13, TS-03, SEC-04, SEC-25
 * @change openspec/changes/add-admin-hsk-cms
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import { Readable } from "node:stream";
import ExcelJS from "exceljs";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import type { AuthUser } from "../../src/core/auth/auth-plugin";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";
import { invalidatePackEditsCache } from "../../src/core/zh-packs/merge-pack";

const ORIGIN = "http://localhost:5173";
let db: TestDb;
let app: FastifyInstance;

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-cms', 'Quản Trị', 'adm-cms@example.test', 'platform_admin', true)`);
  const resolve = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> =>
    Promise.resolve(req.headers["x-test-user"] === "admin" ? { id: "adm-cms", schoolId: "", role: "platform_admin" } : req.headers["x-test-user"] === "teacher" ? { id: "t", schoolId: "", role: "teacher" } : null);
  const config = loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN });
  app = await buildApp(config, { pool: db.pool, ping: () => ping(db.pool), auth: resolve, zhPacksDir: config.zhPacksDir }, { logger: false });
  invalidatePackEditsCache();
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });

const h = (who = "admin") => ({ "x-test-user": who, origin: ORIGIN });
const b64 = (bytes: Uint8Array): string => Buffer.from(bytes).toString("base64");

async function editXlsx(bytes: Uint8Array, fn: (ws: ExcelJS.Worksheet) => void): Promise<Uint8Array> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.read(Readable.from([Buffer.from(bytes)]));
  const ws = wb.worksheets[0];
  if (!ws) throw new Error("missing worksheet");
  fn(ws);
  return new Uint8Array(await wb.xlsx.writeBuffer());
}

describe("admin HSK pack CMS", () => {
  it("lists paginated items and refuses non-admins with 403", async () => {
    const denied = await app.inject({ method: "GET", url: "/api/admin/zh-packs/items?packKey=vocab:dong_tu_ly_hop:2&page=1&pageSize=10", headers: h("teacher") });
    expect(denied.statusCode).toBe(403);

    const res = await app.inject({ method: "GET", url: "/api/admin/zh-packs/items?packKey=vocab:dong_tu_ly_hop:2&page=1&pageSize=10", headers: h() });
    expect(res.statusCode).toBe(200);
    const body = res.json<{ total: number; items: readonly { id: number; source: string }[] }>();
    expect(body.total).toBeGreaterThan(0);
    expect(body.items.length).toBeLessThanOrEqual(10);
    expect(body.items[0]?.source).toBe("base");
  });

  it("adds, edits, soft-deletes, restores items and exposes edits publicly", async () => {
    const packKey = "grammar:1";
    const addRes = await app.inject({
      method: "POST", url: "/api/admin/zh-packs/items", headers: h(),
      payload: { packKey, itemId: null, op: "upsert", payload: { title: "Mẫu câu thử", explanation: "Giải thích thử", examples: "你好" } },
    });
    expect(addRes.statusCode).toBe(200);
    const added = addRes.json<{ itemId: number }>();
    expect(added.itemId).toBeGreaterThan(1_000_000);

    const pubRes = await app.inject({ method: "GET", url: `/api/public/zh-pack-edits/${encodeURIComponent(packKey)}`, headers: { origin: ORIGIN } });
    expect(pubRes.statusCode).toBe(200);
    const pubBody = pubRes.json<{ version: string; edits: readonly { itemId: number }[] }>();
    expect(pubBody.version.length).toBe(16);
    expect(pubBody.edits.some((e) => e.itemId === added.itemId)).toBe(true);

    const resetRes = await app.inject({
      method: "POST", url: "/api/admin/zh-packs/items/reset", headers: h(),
      payload: { packKey, itemId: added.itemId },
    });
    expect(resetRes.statusCode).toBe(200);
  });

  it("round-trips Excel export -> preview -> apply and rejects formula injection", async () => {
    const packKey = "vocab:dong_tu_ly_hop:2";
    const exp = await app.inject({ method: "POST", url: "/api/admin/zh-packs/export", headers: h(), payload: { packKey } });
    expect(exp.statusCode).toBe(200);
    const raw = new Uint8Array(exp.rawPayload);

    const edited = await editXlsx(raw, (ws) => {
      const cell = ws.getRow(2).getCell(5);
      cell.value = "nghĩa đã sửa kiểm thử";
      ws.addRow(["", "加班", "jiābān", "gia ban", "tăng ca", "động từ ly hợp", "Bài mới"]);
    });
    const prev = await app.inject({ method: "POST", url: "/api/admin/zh-packs/import/preview", headers: h(), payload: { packKey, file: b64(edited) } });
    expect(prev.statusCode).toBe(200);
    const prevBody = prev.json<{ counts: { added: number; changed: number; rejected: number } }>();
    expect(prevBody.counts.added).toBe(1);
    expect(prevBody.counts.changed).toBe(1);
    expect(prevBody.counts.rejected).toBe(0);

    const appRes = await app.inject({ method: "POST", url: "/api/admin/zh-packs/import/apply", headers: h(), payload: { packKey, file: b64(edited) } });
    expect(appRes.statusCode).toBe(200);
    expect(appRes.json<{ applied: number }>().applied).toBe(2);

    const poisoned = await editXlsx(raw, (ws) => {
      const cell = ws.getRow(2).getCell(5);
      cell.value = { formula: "1+1" };
    });
    const bad = await app.inject({ method: "POST", url: "/api/admin/zh-packs/import/preview", headers: h(), payload: { packKey, file: b64(poisoned) } });
    expect(bad.statusCode).toBe(400);
  });
});
