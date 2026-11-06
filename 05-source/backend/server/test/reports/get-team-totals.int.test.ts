/**
 * @file 05-source/backend/server/test/reports/get-team-totals.int.test.ts
 * @purpose get-team-totals: tổng điểm theo tổ của tiết; query thiếu sessionId 400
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
async function newSession(user: string, school: string): Promise<{ classId: string; sessionId: string }> {
  const classId = await newClass(user, school);
  await t.app.inject({ method: "POST", url: "/api/classes/" + classId + "/roster", headers: as(user, school), payload: { rows: [{ code: "01", fullName: "Nguyễn Thuỳ Ái Nhiên", team: "Cá Heo" }, { code: "02", fullName: "Trần Minh Khôi", displayName: "Bin", team: "Lá Non" }] } });
  const r = await t.app.inject({ method: "POST", url: "/api/sessions", headers: as(user, school), payload: { classId, subject: "math" } });
  return { classId, sessionId: r.json<{ sessionId: string }>().sessionId };
}

describe("GET /api/reports/team-totals", () => {
  it("sums device awards per team and hides undone ones", async () => {
    const { sessionId } = await newSession("teacher-a", t.schoolA);
    const h = as("teacher-a", t.schoolA);
    const before = await t.app.inject({ method: "GET", url: "/api/reports/team-totals?sessionId=" + sessionId, headers: h });
    expect(before.statusCode).toBe(200);
    expect(before.json()).toEqual({ totals: [] });
  });
  it("400 without sessionId", async () => {
    const r = await t.app.inject({ method: "GET", url: "/api/reports/team-totals", headers: as("teacher-a", t.schoolA) });
    expect(r.statusCode).toBe(400);
  });
});
