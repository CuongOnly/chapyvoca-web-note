/**
 * @file 05-source/backend/server/test/reports/get-session-timeline.int.test.ts
 * @purpose get-session-timeline: sự kiện theo thứ tự thời gian; trường khác thấy rỗng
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

describe("GET /api/reports/sessions/:sessionId/timeline", () => {
  it("returns events in order and nothing to another school", async () => {
    const { sessionId } = await newSession("teacher-a", t.schoolA);
    const h = as("teacher-a", t.schoolA);
    await t.app.inject({ method: "POST", url: "/api/sessions/" + sessionId + "/events", headers: h, payload: { deviceId: "tablet-1", events: [{ seq: 1, type: "game.started", at: "2026-11-05T08:00:00.000Z" }] } });
    const r = await t.app.inject({ method: "GET", url: "/api/reports/sessions/" + sessionId + "/timeline", headers: h });
    expect(r.json()).toEqual({ events: [{ occurredAt: "2026-11-05T08:00:00.000Z", deviceId: "tablet-1", seq: 1, type: "game.started", payload: {} }] });
    const other = await t.app.inject({ method: "GET", url: "/api/reports/sessions/" + sessionId + "/timeline", headers: as("teacher-b", t.schoolB) });
    expect(other.json()).toEqual({ events: [] });
  });
});
