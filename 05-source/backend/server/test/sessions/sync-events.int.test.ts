/**
 * @file 05-source/backend/server/test/sessions/sync-events.int.test.ts
 * @purpose sync-events: lưu lô sự kiện, gửi lại = 0; điểm âm 422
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

describe("POST /api/sessions/:sessionId/events", () => {
  it("stores a batch once (re-send stores nothing)", async () => {
    const { sessionId } = await newSession("teacher-a", t.schoolA);
    const payload = { deviceId: "tablet-1", events: [{ seq: 1, type: "game.started", at: "2026-11-05T08:00:00.000Z" }, { seq: 2, type: "draw.made", payload: { studentId: "s-1" }, at: "2026-11-05T08:00:05.000Z" }] };
    const first = await t.app.inject({ method: "POST", url: "/api/sessions/" + sessionId + "/events", headers: as("teacher-a", t.schoolA), payload });
    const again = await t.app.inject({ method: "POST", url: "/api/sessions/" + sessionId + "/events", headers: as("teacher-a", t.schoolA), payload });
    expect([first.json(), again.json()]).toEqual([{ stored: 2 }, { stored: 0 }]);
  });
  it("422 for negative points from a device", async () => {
    const { sessionId } = await newSession("teacher-a", t.schoolA);
    const payload = { deviceId: "tablet-1", events: [{ seq: 9, type: "points.awarded", payload: { points: -3 }, at: "2026-11-05T08:01:00.000Z" }] };
    const r = await t.app.inject({ method: "POST", url: "/api/sessions/" + sessionId + "/events", headers: as("teacher-a", t.schoolA), payload });
    expect(r.statusCode).toBe(422);
  });
});
