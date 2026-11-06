/**
 * @file 05-source/backend/server/test/sessions/award-points.int.test.ts
 * @purpose award-points: 201 + eventId; điểm âm bị Zod chặn (400) trước khi tới CSDL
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

describe("POST /api/sessions/:sessionId/awards", () => {
  it("awards positive points", async () => {
    const { sessionId } = await newSession("teacher-a", t.schoolA);
    const r = await t.app.inject({ method: "POST", url: "/api/sessions/" + sessionId + "/awards", headers: as("teacher-a", t.schoolA), payload: { teamId: null, studentId: null, questionId: "q1", points: 10, role: "primary" } });
    expect(r.statusCode).toBe(201);
    expect(r.json<{ eventId: string }>().eventId).toMatch(/^[0-9]+$/);
  });
  it("400 for negative points", async () => {
    const { sessionId } = await newSession("teacher-a", t.schoolA);
    const r = await t.app.inject({ method: "POST", url: "/api/sessions/" + sessionId + "/awards", headers: as("teacher-a", t.schoolA), payload: { teamId: null, studentId: null, questionId: "q1", points: -1, role: "primary" } });
    expect(r.statusCode).toBe(400);
  });
});
