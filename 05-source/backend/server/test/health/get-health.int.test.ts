/**
 * @file 05-source/backend/server/test/health/get-health.int.test.ts
 * @purpose get-health: công khai, chỉ { status, db }; route lạ 404 với errorKey
 * @exports -
 * @reuses test/helpers/test-app
 * @standards CC-13, TS-03 (synthetic data only)
 * @change openspec/changes/server-core
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startTestApp, type TestApp } from "../helpers/test-app";

let t: TestApp;
beforeAll(async () => { t = await startTestApp(); }, 60_000);
afterAll(async () => { await t.app.close(); await t.db.close(); });

describe("GET /api/health", () => {
  it("is public and reveals nothing else", async () => {
    const r = await t.app.inject({ method: "GET", url: "/api/health" });
    expect(r.statusCode).toBe(200);
    expect(r.json()).toEqual({ status: "ok" });
  });
  it("unknown routes answer 404 with an error key", async () => {
    const r = await t.app.inject({ method: "GET", url: "/api/nope" });
    expect(r.statusCode).toBe(404);
    expect(r.json<{ errorKey: string }>().errorKey).toBe("error.notFound");
  });
});
