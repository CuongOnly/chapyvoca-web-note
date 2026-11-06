/**
 * @file 05-source/backend/server/test/classes/create-class.int.test.ts
 * @purpose create-class: 201 + classId; chưa đăng nhập 401; body sai 400; Origin lạ 403; lỗi chỉ có errorKey + correlationId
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

describe("POST /api/classes", () => {
  it("creates a class for the signed-in teacher", async () => {
    const r = await t.app.inject({ method: "POST", url: "/api/classes", headers: as("teacher-a", t.schoolA), payload: { name: "3B", gradeBand: "g3-5" } });
    expect(r.statusCode).toBe(201);
    expect(Object.keys(r.json<object>())).toEqual(["classId"]);
  });
  it("401 without a session", async () => {
    const r = await t.app.inject({ method: "POST", url: "/api/classes", headers: { origin: "http://localhost:5173" }, payload: { name: "3B", gradeBand: "g3-5" } });
    expect(r.statusCode).toBe(401);
    expect(r.json()).toEqual({ errorKey: "error.auth.required", correlationId: r.headers["x-correlation-id"] });
  });
  it("400 on unknown fields (strict body)", async () => {
    const r = await t.app.inject({ method: "POST", url: "/api/classes", headers: as("teacher-a", t.schoolA), payload: { name: "3B", gradeBand: "g3-5", admin: true } });
    expect(r.statusCode).toBe(400);
    expect(r.json<{ errorKey: string }>().errorKey).toBe("error.validation");
  });
  it("403 when Origin is not allow-listed (CSRF)", async () => {
    const r = await t.app.inject({ method: "POST", url: "/api/classes", headers: { ...as("teacher-a", t.schoolA), origin: "https://evil.example" }, payload: { name: "3B", gradeBand: "g3-5" } });
    expect(r.statusCode).toBe(403);
    expect(r.json<{ errorKey: string }>().errorKey).toBe("error.forbiddenOrigin");
  });
});
