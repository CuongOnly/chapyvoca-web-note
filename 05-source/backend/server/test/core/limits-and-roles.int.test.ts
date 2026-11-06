/**
 * @file 05-source/backend/server/test/core/limits-and-roles.int.test.ts
 * @purpose Giới hạn tần suất theo nhóm (sync 120/phút → 429 error.rateLimited), route giáo viên từ chối platform_admin, payload sự kiện bị giới hạn
 * @exports -
 * @reuses test/helpers/test-app
 * @standards CC-13, SEC-21, SEC-04, SEC-01
 * @change openspec/changes/server-core
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { as, ORIGIN, startTestApp, type TestApp } from "../helpers/test-app";

let t: TestApp;
beforeAll(async () => { t = await startTestApp(); }, 60_000);
afterAll(async () => { await t.app.close(); await t.db.close(); });

const SESSION = "6f1c7a3e-0000-4000-8000-000000000001";
const SYNC_LIMIT = 120;

describe("limits and roles", () => { // thứ tự quan trọng: test giới hạn tần suất dùng hết hạn mức nên chạy cuối
  it("event payloads with nested structures are rejected", async () => {
    const payload = { deviceId: "d2", events: [{ seq: 1, type: "draw.made", payload: { a: { b: { c: 1 } } }, at: "2026-11-05T08:00:00.000Z" }] };
    const r = await t.app.inject({ method: "POST", url: "/api/sessions/" + SESSION + "/events", headers: as("teacher-p", t.schoolB), payload });
    expect(r.statusCode).toBe(400);
  });

  it("teacher routes refuse a platform admin session", async () => {
    const r = await t.app.inject({ method: "GET", url: "/api/classes", headers: { "x-test-user": "admin@" + t.schoolA, "x-test-role": "platform_admin", origin: ORIGIN } });
    expect(r.statusCode).toBe(401);
  });

  it("sync group is limited to 120 requests per minute", async () => {
    const url = "/api/sessions/" + SESSION + "/events";
    const codes: number[] = [];
    for (let i = 0; i <= SYNC_LIMIT; i += 1) {
      const r = await t.app.inject({ method: "POST", url, headers: as("teacher-r", t.schoolA), payload: { deviceId: "d", events: "bad" } });
      codes.push(r.statusCode);
    }
    expect(codes[0]).toBe(400);
    expect(codes.at(-1)).toBe(429); // quá 120 yêu cầu/phút (kể cả yêu cầu của test trước)
  });
});
