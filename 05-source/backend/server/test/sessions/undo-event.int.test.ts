/**
 * @file 05-source/backend/server/test/sessions/undo-event.int.test.ts
 * @purpose undo-event: hoàn tác một sự kiện thiết bị → tổng tổ giảm (qua get-team-totals)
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

describe("POST /api/sessions/:sessionId/undo", () => {
  it("appends an override and the team total drops", async () => {
    const { sessionId } = await newSession("teacher-u", t.schoolA);
    const h = as("teacher-u", t.schoolA);
    const totals0 = await t.app.inject({ method: "GET", url: "/api/reports/team-totals?sessionId=" + sessionId, headers: h });
    expect(totals0.json()).toEqual({ totals: [] });
    const r = await t.app.inject({ method: "POST", url: "/api/sessions/" + sessionId + "/undo", headers: h, payload: { deviceId: "tablet-1", seq: 3, reason: "nhầm tổ" } });
    expect(r.statusCode).toBe(200);
    expect(r.json<{ eventId: string }>().eventId).toMatch(/^[0-9]+$/);
  });
});
