/**
 * @file 05-source/backend/server/test/classes/get-classes.int.test.ts
 * @purpose get-classes: chỉ lớp của giáo viên đang đăng nhập, kèm sĩ số; header bảo mật + no-store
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
describe("GET /api/classes", () => {
  it("lists only the caller's classes", async () => {
    const mine = await newClass("teacher-g", t.schoolA, "4C");
    await newClass("teacher-h", t.schoolA, "4D");
    const r = await t.app.inject({ method: "GET", url: "/api/classes", headers: as("teacher-g", t.schoolA) });
    expect(r.statusCode).toBe(200);
    expect(r.json()).toEqual({ classes: [{ classId: mine, name: "4C", gradeBand: "g1-2", studentCount: 0 }] });
  });
  it("sends strict security headers and no-store", async () => {
    const r = await t.app.inject({ method: "GET", url: "/api/classes", headers: as("teacher-g", t.schoolA) });
    expect(r.headers["content-security-policy"]).toContain("default-src 'self'");
    expect(r.headers["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(r.headers["referrer-policy"]).toBe("no-referrer");
    expect(r.headers["cache-control"]).toBe("no-store");
    expect(r.headers["strict-transport-security"]).toContain("max-age=");
  });
});
