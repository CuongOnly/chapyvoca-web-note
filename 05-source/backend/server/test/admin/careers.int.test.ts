/**
 * @file 05-source/backend/server/test/admin/careers.int.test.ts
 * @purpose Spec add-career-content qua HTTP: công khai đọc 12 nghề (gói tĩnh); quản trị tải Excel một nghề → đọc lại khớp từng dòng; sửa trong Excel → xem trước (bài đổi, số đếm trước/sau) → áp → học viên thấy bản mới, danh sách quản trị ghi "Đã sửa"; tệp lỗi → lỗi theo trang/dòng, áp bị 400; tệp mẫu → nghề mới xếp cuối; khôi phục bản gốc; giáo viên bị chặn
 * @exports -
 * @reuses core/app/build-app, core/excel/{careers-workbook,read-careers-workbook}, shared/testing/db, exceljs
 * @standards CC-13, TS-03 (dữ liệu giả), SEC-25, ADR-0015
 * @change openspec/changes/add-career-content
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
import { CAREER_SHEETS } from "../../src/core/excel/careers-workbook";
import { readCareerWorkbook } from "../../src/core/excel/read-careers-workbook";
import { invalidateCareers } from "../../src/core/zh/careers-store";

const ORIGIN = "http://localhost:5173";
let db: TestDb;
let app: FastifyInstance;

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role, "twoFactorEnabled") values ('adm-cr', 'Quản Trị', 'adm-cr@example.test', 'platform_admin', true)`);
  const resolve = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> =>
    Promise.resolve(req.headers["x-test-user"] === "admin" ? { id: "adm-cr", schoolId: "", role: "platform_admin" } : req.headers["x-test-user"] === "teacher" ? { id: "t", schoolId: "", role: "teacher" } : null);
  const config = loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN });
  app = await buildApp(config, { pool: db.pool, ping: () => ping(db.pool), auth: resolve, zhPacksDir: config.zhPacksDir }, { logger: false });
  invalidateCareers();
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });

const h = (who = "admin") => ({ "x-test-user": who, origin: ORIGIN });
const b64 = (bytes: Uint8Array): string => Buffer.from(bytes).toString("base64");
const exportOf = async (id: string | null): Promise<Uint8Array> => new Uint8Array((await app.inject({ method: "POST", url: "/api/admin/careers/export", headers: h(), payload: { id } })).rawPayload);
const preview = (bytes: Uint8Array) => app.inject({ method: "POST", url: "/api/admin/careers/import/preview", headers: h(), payload: { file: b64(bytes) } });
const apply = (bytes: Uint8Array) => app.inject({ method: "POST", url: "/api/admin/careers/import/apply", headers: h(), payload: { file: b64(bytes) } });
const pub = <T>(url: string) => app.inject({ method: "GET", url, headers: { origin: ORIGIN } }).then((r) => r.json<T>());
interface Pack { readonly lessons: readonly { readonly id: string; readonly vocab: readonly string[][]; readonly phrases: readonly string[][]; readonly drills?: readonly unknown[] }[] }

/** Sửa tệp Excel như người dùng: hàm nhận workbook, trả bytes mới. */
async function edit(bytes: Uint8Array, change: (wb: ExcelJS.Workbook) => void): Promise<Uint8Array> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.read(Readable.from([Buffer.from(bytes)]));
  change(wb);
  return new Uint8Array(await wb.xlsx.writeBuffer());
}
const sheet = (wb: ExcelJS.Workbook, name: string): ExcelJS.Worksheet => { const ws = wb.getWorksheet(name); if (!ws) throw new Error("no sheet " + name); return ws; };

describe("career content", () => {
  it("serves the 12 static careers publicly, with full lessons", async () => {
    const index = await pub<{ items: { id: string; lessons: unknown[] }[] }>("/api/public/careers");
    expect(index.items).toHaveLength(12);
    const pack = await pub<Pack>("/api/public/careers/ke-toan");
    expect(pack.lessons.map((l) => l.id)).toEqual(["hoa-don-thue", "thanh-toan-cong-no", "bao-cao-tai-chinh"]);
    expect(pack.lessons.every((l) => l.vocab.length > 0 && l.phrases.length > 0)).toBe(true);
  });

  /** Bài không kèm bài tập tình huống (phần Excel không chứa). */
  const withoutDrills = (l: object): unknown => Object.fromEntries(Object.entries(l).filter(([k]) => k !== "drills"));

  it("exports a career as Excel that reads back to the same content; teachers are refused", async () => {
    const bytes = await exportOf("ke-toan");
    const back = await readCareerWorkbook(bytes);
    const pack = await pub<Pack>("/api/public/careers/ke-toan");
    expect(back.ok && back.value.problems).toEqual([]);
    expect(back.ok && back.value.doc?.pack.lessons).toEqual(pack.lessons.map(withoutDrills)); // bài tập tình huống không nằm trong Excel (nhập lại thì giữ nguyên — keepDrills)
    expect((await app.inject({ method: "POST", url: "/api/admin/careers/export", headers: h("teacher"), payload: { id: "ke-toan" } })).statusCode).toBe(403);
  });

  it("previews an edit, applies it, shows it to learners and marks it edited; restore brings the original back", async () => {
    const changed = await edit(await exportOf("y-te"), (wb) => {
      sheet(wb, CAREER_SHEETS.vocab).addRow(["kham-benh", "挂号", "guàhào", "đăng ký khám", "Động từ"]);
      sheet(wb, CAREER_SHEETS.lessons).getRow(2).getCell(2).value = "Khám bệnh (đã sửa)";
    });
    const p = (await preview(changed)).json<{ isNew: boolean; lessons: { changed: string[] }; before: { vocab: number }; after: { vocab: number } }>();
    expect(p.isNew).toBe(false);
    expect(p.lessons.changed).toEqual(["Khám bệnh (đã sửa)"]);
    expect(p.after.vocab).toBe(p.before.vocab + 1);
    expect((await apply(changed)).statusCode).toBe(200);
    const pack = await pub<Pack>("/api/public/careers/y-te");
    expect(pack.lessons[0]?.vocab.at(-1)?.[0]).toBe("挂号");
    expect(pack.lessons[0]?.drills?.length).toBe(6); // sửa qua Excel không làm mất bài tập tình huống
    const list = (await app.inject({ method: "GET", url: "/api/admin/careers", headers: h() })).json<{ careers: { meta: { id: string }; edited: boolean }[] }>();
    expect(list.careers.find((c) => c.meta.id === "y-te")?.edited).toBe(true);
    expect((await app.inject({ method: "POST", url: "/api/admin/careers/reset", headers: h(), payload: { id: "y-te" } })).statusCode).toBe(200);
    expect((await pub<Pack>("/api/public/careers/y-te")).lessons[0]?.vocab.some((v) => v[0] === "挂号")).toBe(false);
  });

  it("reports problems by sheet and row and refuses to apply a broken file", async () => {
    const broken = await edit(await exportOf("y-te"), (wb) => {
      sheet(wb, CAREER_SHEETS.vocab).addRow(["kham-benh", "挂号", "", "đăng ký khám", ""]);
      sheet(wb, CAREER_SHEETS.phrases).addRow(["khong-co", "你好。", "Nǐ hǎo.", "Xin chào."]);
      sheet(wb, CAREER_SHEETS.dialogue).addRow(["kham-benh", "C", "你好。", "Nǐ hǎo.", "Xin chào."]);
    });
    const p = (await preview(broken)).json<{ doc: unknown; problems: { sheet: string; reason: string }[] }>();
    expect(p.doc).toBeNull();
    expect(p.problems.map((x) => [x.sheet, x.reason])).toEqual([[CAREER_SHEETS.vocab, "required"], [CAREER_SHEETS.phrases, "unknown_lesson"], [CAREER_SHEETS.dialogue, "bad_speaker"]]);
    expect((await apply(broken)).statusCode).toBe(400);
  });

  it("creates a new career from the template; it is listed last", async () => {
    const created = await edit(await exportOf(null), (wb) => { sheet(wb, CAREER_SHEETS.career).getRow(2).getCell(2).value = "lai-xe"; });
    expect((await preview(created)).json<{ isNew: boolean }>().isNew).toBe(true);
    expect((await apply(created)).json()).toMatchObject({ id: "lai-xe", lessons: 1 });
    const index = await pub<{ items: { id: string }[] }>("/api/public/careers");
    expect(index.items.at(-1)?.id).toBe("lai-xe");
  });
});
