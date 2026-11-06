/**
 * @file 05-source/backend/server/test/classes/import-roster.int.test.ts
 * @purpose import-roster: ghi danh sách (tên giả); 81 dòng 400; lớp của trường khác 404 (không lộ tồn tại, không SQL trong thân lỗi)
 * @exports -
 * @reuses test/helpers/test-app
 * @standards CC-13, TS-03 (synthetic data only)
 * @change openspec/changes/server-core
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { as, startTestApp, type TestApp } from "../helpers/test-app";

let t: TestApp;
beforeAll(async () => { t = await startTestApp(); }, 60_000);
afterAll(async () => { await t.app.close(); await t.db.close(); });

/** Tạo lớp cho giáo viên và trả classId. */
async function newClass(user: string, school: string, name = "2A"): Promise<string> {
  const r = await t.app.inject({ method: "POST", url: "/api/classes", headers: as(user, school), payload: { name, gradeBand: "g1-2" } });
  return (r.json<{ classId: string }>()).classId;
}
describe("POST /api/classes/:classId/roster", () => {
  it("writes the roster rows", async () => {
    const classId = await newClass("teacher-a", t.schoolA);
    const r = await t.app.inject({ method: "POST", url: "/api/classes/" + classId + "/roster", headers: as("teacher-a", t.schoolA), payload: { rows: [{ code: "01", fullName: "Nguyễn Thuỳ Ái Nhiên", team: "Cá Heo" }, { code: "02", fullName: "Trần Minh Khôi", displayName: "Bin", team: "Lá Non" }] } });
    expect(r.statusCode).toBe(200);
    expect(r.json()).toEqual({ written: 2 });
  });
  it("400 for more than 80 rows", async () => {
    const classId = await newClass("teacher-a", t.schoolA);
    const rows = Array.from({ length: 81 }, (_, i) => ({ code: String(i), fullName: "Học Sinh " + String(i) }));
    const r = await t.app.inject({ method: "POST", url: "/api/classes/" + classId + "/roster", headers: as("teacher-a", t.schoolA), payload: { rows } });
    expect(r.statusCode).toBe(400);
  });
  it("404 for a class of another school, with no SQL in the body", async () => {
    const classId = await newClass("teacher-a", t.schoolA);
    const r = await t.app.inject({ method: "POST", url: "/api/classes/" + classId + "/roster", headers: as("teacher-b", t.schoolB), payload: { rows: [{ code: "01", fullName: "Nguyễn Thuỳ Ái Nhiên", team: "Cá Heo" }, { code: "02", fullName: "Trần Minh Khôi", displayName: "Bin", team: "Lá Non" }] } });
    expect(r.statusCode).toBe(404);
    expect(Object.keys(r.json<object>()).sort()).toEqual(["correlationId", "errorKey"]);
    expect(r.body).not.toMatch(/select|forbidden|app\./i);
  });
});

describe("GET /api/classes/:classId/roster", () => {
  it("404 for a class the caller does not teach", async () => {
    const classId = await newClass("teacher-a", t.schoolA);
    const r = await t.app.inject({ method: "GET", url: "/api/classes/" + classId + "/roster", headers: as("teacher-other", t.schoolA) });
    expect(r.statusCode).toBe(404);
  });
});
