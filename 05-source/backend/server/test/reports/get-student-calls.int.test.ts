/**
 * @file 05-source/backend/server/test/reports/get-student-calls.int.test.ts
 * @purpose get-student-calls: mỗi học sinh có số lần được gọi (0 khi chưa gọi)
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

describe("GET /api/reports/student-calls", () => {
  it("lists students with call counts", async () => {
    const { classId } = await newSession("teacher-a", t.schoolA);
    const r = await t.app.inject({ method: "GET", url: "/api/reports/student-calls?classId=" + classId, headers: as("teacher-a", t.schoolA) });
    expect(r.statusCode).toBe(200);
    const names = r.json<{ students: { displayName: string; timesCalled: number }[] }>().students.map((s) => [s.displayName, s.timesCalled]);
    expect(names.sort()).toEqual([["Bin", 0], ["Nhiên", 0]]);
  });
});
