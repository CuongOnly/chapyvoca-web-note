/**
 * @file 05-source/backend/server/test/admin/translations.int.test.ts
 * @purpose Spec translation-manager: khoá code tự xuất hiện, sửa tiếng Anh (kiểm tham số), xuất Excel "thiếu tiếng Anh", nhập Excel có xem trước + từ chối dòng sai tham số, tệp độc hại bị từ chối trước khi ghi, công khai + phiên bản
 * @exports -
 * @reuses core/app/build-app, core/excel/*, shared/testing/db, exceljs, fflate
 * @standards CC-13, TS-03 (synthetic data only), SEC-25, ADR-0013 §4
 * @change openspec/changes/add-translation-manager
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import ExcelJS from "exceljs";
import type { FastifyInstance } from "fastify";
import { zipSync } from "fflate";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import type { AuthUser } from "../../src/core/auth/auth-plugin";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";
import { buildMessagesWorkbook } from "../../src/core/excel/messages-workbook";
import { readMessagesWorkbook } from "../../src/core/excel/read-messages-workbook";

const ORIGIN = "http://localhost:5173";
let db: TestDb;
let app: FastifyInstance;
const CATALOG = [
  { key: "console.next", vi: "Tiếp", en: "", params: [] },
  { key: "console.hello", vi: "Chào {name}", en: "", params: ["name"] },
  { key: "console.done", vi: "Xong", en: "Done", params: [] },
];

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-1', 'Quản Trị', 'adm@example.test', 'platform_admin', true)`);
  await db.asSuperuser("select maint.publish_code_messages($1::jsonb)", [JSON.stringify(CATALOG)]);
  const resolve = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> =>
    Promise.resolve(req.headers["x-test-user"] === "admin" ? { id: "adm-1", schoolId: "", role: "platform_admin" } : req.headers["x-test-user"] === "teacher" ? { id: "t", schoolId: "", role: "teacher" } : null);
  app = await buildApp(loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN }), { pool: db.pool, ping: () => ping(db.pool), auth: resolve }, { logger: false });
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });

const h = (who = "admin") => ({ "x-test-user": who, origin: ORIGIN });
/** Sửa kích thước giải nén khai báo (header cục bộ + thư mục trung tâm) thành 100 byte — zip nói dối. */
function forgeSizes(zip: Uint8Array): Uint8Array {
  const out = Uint8Array.from(zip);
  const v = new DataView(out.buffer);
  for (let i = 0; i + 4 <= out.length; i += 1) {
    const sig = v.getUint32(i, true);
    if (sig === 0x04034b50) v.setUint32(i + 22, 100, true);
    if (sig === 0x02014b50) v.setUint32(i + 24, 100, true);
  }
  return out;
}
const preview = (bytes: Uint8Array) => app.inject({ method: "POST", url: "/api/admin/messages/import/preview", headers: h(), payload: { file: Buffer.from(bytes).toString("base64") } });

describe("translation manager", () => {
  it("lists code keys with progress; only admins", async () => {
    const r = await app.inject({ method: "GET", url: "/api/admin/messages?filter=missing", headers: h() });
    expect(r.json()).toMatchObject({ total: 3, missing: 2 });
    expect(r.json<{ messages: { key: string }[] }>().messages.map((m) => m.key).sort()).toEqual(["console.hello", "console.next"]);
    expect((await app.inject({ method: "GET", url: "/api/admin/messages", headers: h("teacher") })).statusCode).toBe(403);
  });

  it("checks placeholders when saving, and published English reaches the public endpoint", async () => {
    const v0 = (await app.inject({ method: "GET", url: "/api/public/version" })).json<{ i18n: number }>().i18n;
    const bad = await app.inject({ method: "POST", url: "/api/admin/messages/console.hello", headers: h(), payload: { en: "Hello" } });
    expect(bad.statusCode).toBe(400);
    expect((await app.inject({ method: "POST", url: "/api/admin/messages/console.hello", headers: h(), payload: { en: "Hello {name}" } })).statusCode).toBe(200);
    expect((await app.inject({ method: "GET", url: "/api/public/i18n" })).json<{ en: Record<string, string> }>().en).toMatchObject({ "console.hello": "Hello {name}", "console.done": "Done" });
    expect((await app.inject({ method: "GET", url: "/api/public/version" })).json<{ i18n: number }>().i18n).toBeGreaterThan(v0);
  });

  it("exports exactly the missing English as a downloadable workbook", async () => {
    const r = await app.inject({ method: "GET", url: "/api/admin/messages/export?scope=missing", headers: h() });
    expect(r.headers["content-disposition"]).toMatch(/^attachment; filename="chapyvoca-missing-\d{4}-\d{2}-\d{2}\.xlsx"$/);
    const rows = await readMessagesWorkbook(new Uint8Array(r.rawPayload));
    expect(rows.ok && rows.value.map((x) => x.key)).toEqual(["console.next"]);
  });

  it("import: preview rejects a dropped placeholder, apply writes the valid rows only", async () => {
    const file = await buildMessagesWorkbook([
      { key: "console.next", source: "code", vi: "Tiếp", en: "Next" },
      { key: "console.hello", source: "code", vi: "Chào {name}", en: "Hi there" },
      { key: "console.ghost", source: "code", vi: "Ma", en: "Ghost" },
    ]);
    const p = await preview(file);
    const rows = p.json<{ rows: { key: string; status: string; reason: string | null }[] }>().rows;
    expect(rows.map((r) => [r.key, r.status, r.reason])).toEqual([["console.next", "new", null], ["console.hello", "rejected", "params"], ["console.ghost", "rejected", "unknown_key"]]);
    const a = await app.inject({ method: "POST", url: "/api/admin/messages/import/apply", headers: h(), payload: { rows: rows.map((r) => ({ key: r.key, en: r.key === "console.next" ? "Next" : "Hi there" })) } });
    expect(a.json()).toEqual({ applied: 1, rejected: 2 });
  });

  it("refuses hostile files before any row is written", async () => {
    expect((await preview(new TextEncoder().encode("not a workbook"))).statusCode).toBe(400);
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("messages");
    ws.addRow(["key", "source", "vietnamese", "english", "notes"]);
    ws.addRow(["console.next", "code", "Tiếp", { formula: "HYPERLINK(\"http://evil\",\"x\")" }, ""]);
    expect((await preview(new Uint8Array(await wb.xlsx.writeBuffer()))).json<{ errorKey: string }>().errorKey).toBe("error.file.invalid");
    const bomb = zipSync({ "xl/huge.xml": new Uint8Array(25_000_000) }, { level: 9 });
    expect((await preview(bomb)).statusCode).toBe(400);
    const forged = forgeSizes(bomb); // kích thước giải nén khai báo giả = 100 byte
    expect((await preview(forged)).json<{ errorKey: string }>().errorKey).toBe("error.file.invalid");
  });
});
