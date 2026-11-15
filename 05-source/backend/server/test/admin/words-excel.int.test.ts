/**
 * @file 05-source/backend/server/test/admin/words-excel.int.test.ts
 * @purpose Spec add-dictionary-excel qua HTTP: xuất các dòng còn thiếu → .xlsx đúng bố cục; điền nghĩa trong Excel → xem trước (mới / đổi / giữ / từ chối: chữ không phải Hán, thiếu nghĩa, trùng) → áp một giao dịch → danh sách công khai có ngay; tệp có công thức / sai bố cục bị từ chối cả tệp; chỉ admin
 * @exports -
 * @reuses core/app/build-app, core/excel/words-workbook, shared/testing/db, exceljs
 * @standards CC-13, TS-03 (dữ liệu giả), SEC-25, ADR-0013 §4
 * @change openspec/changes/add-dictionary-excel
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import ExcelJS from "exceljs";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import type { AuthUser } from "../../src/core/auth/auth-plugin";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";
import { readWordsWorkbook, WORD_COLUMNS } from "../../src/core/excel/words-workbook";

const ORIGIN = "http://localhost:5173";
let db: TestDb;
let app: FastifyInstance;

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-we', 'Quản Trị', 'adm-we@example.test', 'platform_admin', true)`);
  const resolve = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> =>
    Promise.resolve(req.headers["x-test-user"] === "admin" ? { id: "adm-we", schoolId: "", role: "platform_admin" } : req.headers["x-test-user"] === "teacher" ? { id: "t", schoolId: "", role: "teacher" } : null);
  app = await buildApp(loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN }), { pool: db.pool, ping: () => ping(db.pool), auth: resolve }, { logger: false });
  await app.inject({ method: "POST", url: "/api/admin/words", headers: h(), payload: { zh: "熊猫", pinyin: "xióngmāo", meaning: "gấu trúc", wordType: "Danh từ", hanViet: "Hùng Miêu" } });
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });

const h = (who = "admin") => ({ "x-test-user": who, origin: ORIGIN });
const GAPS = [
  { zh: "练习", pinyin: "liànxí", meaning: "", wordType: "", hanViet: "Luyện Tập" },
  { zh: "每", pinyin: "měi", meaning: "", wordType: "", hanViet: "" },
];

/** Tệp .xlsx tự dựng (giả lập người điền trong Excel). */
async function sheet(rows: readonly (readonly (string | { formula: string })[])[], header: readonly string[] = WORD_COLUMNS): Promise<Uint8Array> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("words");
  ws.addRow([...header]);
  for (const r of rows) ws.addRow([...r]);
  return new Uint8Array(await wb.xlsx.writeBuffer());
}
const preview = (bytes: Uint8Array) => app.inject({ method: "POST", url: "/api/admin/words/import/preview", headers: h(), payload: { file: Buffer.from(bytes).toString("base64") } });
interface Preview { readonly rows: readonly { readonly zh: string; readonly status: string; readonly reason: string | null }[] }

describe("dictionary Excel", () => {
  it("exports the filtered gap rows as .xlsx with the dictionary layout; only admins", async () => {
    const r = await app.inject({ method: "POST", url: "/api/admin/words/export", headers: h(), payload: { scope: "gaps", rows: GAPS } });
    expect(r.statusCode).toBe(200);
    expect(r.headers["content-disposition"]).toMatch(/chapyvoca-words-gaps-\d{4}-\d{2}-\d{2}\.xlsx/);
    const back = await readWordsWorkbook(new Uint8Array(r.rawPayload));
    expect(back.ok && back.value.map((x) => [x.zh, x.pinyin, x.hanViet])).toEqual([["练习", "liànxí", "Luyện Tập"], ["每", "měi", ""]]);
    expect((await app.inject({ method: "POST", url: "/api/admin/words/export", headers: h("teacher"), payload: { scope: "gaps", rows: GAPS } })).statusCode).toBe(403);
  });

  it("previews new, changed, unchanged and rejected rows, then applies only the good ones", async () => {
    const file = await sheet([
      ["练习", "liànxí", "luyện tập", "Động từ", "Luyện Tập", ""],
      ["熊猫", "xióngmāo", "gấu trúc (con vật)", "Danh từ", "Hùng Miêu", ""],
      ["每", "měi", "", "", "", ""],
      ["abc", "x", "y", "", "", ""],
      ["练习", "liànxí", "lần hai", "", "", ""],
    ]);
    const res = await preview(file);
    const p = res.json<Preview>();
    expect(p.rows.map((r) => [r.zh, r.status, r.reason])).toEqual([
      ["练习", "new", null], ["熊猫", "changed", null], ["每", "rejected", "invalid_meaning"], ["abc", "rejected", "invalid_zh"], ["练习", "rejected", "duplicate"],
    ]);
    const apply = await app.inject({ method: "POST", url: "/api/admin/words/import/apply", headers: h(), payload: { rows: p.rows.map(({ zh }, i) => ({ zh, pinyin: i === 2 ? "měi" : "x", meaning: i === 2 ? "" : "nghĩa", wordType: "", hanViet: "" })) } });
    expect(apply.json()).toEqual({ applied: 2, rejected: 3 });
    const pub = (await app.inject({ method: "GET", url: "/api/public/zh-words", headers: { origin: ORIGIN } })).json<{ words: { zh: string; meaning: string }[] }>();
    expect(pub.words.find((w) => w.zh === "练习")?.meaning).toBe("nghĩa");
  });

  it("refuses formulas and other layouts as a whole file", async () => {
    expect((await preview(await sheet([["一", "yī", { formula: "1+1" }, "", "", ""]]))).statusCode).toBe(400);
    expect((await preview(await sheet([["一", "yī", "một", "", "", ""]], ["key", "source", "vietnamese", "english", "notes"]))).statusCode).toBe(400);
    expect((await preview(new Uint8Array([1, 2, 3]))).statusCode).toBe(400);
  });
});
