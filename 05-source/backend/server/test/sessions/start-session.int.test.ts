/**
 * @file 05-source/backend/server/test/sessions/start-session.int.test.ts
 * @purpose start-session: giáo viên của lớp mở tiết (201); người khác cùng trường 404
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
describe("POST /api/sessions", () => {
  it("starts a session for the class teacher", async () => {
    const classId = await newClass("teacher-a", t.schoolA);
    const r = await t.app.inject({ method: "POST", url: "/api/sessions", headers: as("teacher-a", t.schoolA), payload: { classId, subject: "english" } });
    expect(r.statusCode).toBe(201);
    expect(r.json<{ sessionId: string }>().sessionId).toMatch(/^[0-9a-f-]{36}$/);
  });
  it("404 for a teacher who does not teach the class", async () => {
    const classId = await newClass("teacher-a", t.schoolA);
    const r = await t.app.inject({ method: "POST", url: "/api/sessions", headers: as("intruder", t.schoolA), payload: { classId, subject: "math" } });
    expect(r.statusCode).toBe(404);
  });
});
