/**
 * @file 05-source/backend/server/test/learner/league.int.test.ts
 * @purpose Thi đua học viên (add-learner-league): gửi XP (gửi lại không cộng hai lần), hoàn thành phần (thưởng một lần), bảng công khai xếp hạng đúng + ẩn tên + lọc cấp, hạng của tôi; khách không gửi được XP; dữ liệu sai → 400; xếp hạng bằng điểm cùng hạng
 * @exports -
 * @reuses core/app/build-app, core/league/rank-league, shared/testing/db
 * @standards CC-13, TS-03 (dữ liệu giả), SEC-01, SEC-04, rule 6
 * @change openspec/changes/add-learner-league
 */
import { withTestDb, type TestDb } from "@classplay/testing/db";
import type { FastifyInstance } from "fastify";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { buildApp } from "../../src/core/app/build-app";
import type { AuthUser } from "../../src/core/auth/auth-plugin";
import { loadConfig } from "../../src/core/config/load-config";
import { ping } from "../../src/core/db/pool";
import { rankLeague } from "../../src/core/league/rank-league";

const ORIGIN = "http://localhost:5173";
let db: TestDb;
let app: FastifyInstance;
const vnDay = (): string => new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10); // ngày theo giờ Việt Nam (UTC+7)

beforeAll(async () => {
  db = await withTestDb();
  await db.asSuperuser(`insert into auth."user" (id, name, email, role) values ('lg-1', 'Một', 'lg-1@example.test', 'learner'), ('lg-2', 'Hai', 'lg-2@example.test', 'learner')`);
  const resolve = (req: { readonly headers: Record<string, string | string[] | undefined> }): Promise<AuthUser | null> => {
    const who = req.headers["x-test-user"];
    return Promise.resolve(typeof who === "string" && who.startsWith("lg-") ? { id: who, schoolId: "", role: "learner", name: who } : null);
  };
  app = await buildApp(loadConfig({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN }), { pool: db.pool, ping: () => ping(db.pool), auth: resolve }, { logger: false });
  for (const [who, name, level, hide] of [["lg-1", "Bạn Một", "2", false], ["lg-2", "Bạn Hai", "3", true]] as const) {
    await app.inject({ method: "POST", url: "/api/learner/profile", headers: { origin: ORIGIN, "x-test-user": who }, payload: { displayName: name, hskLevel: level, persona: "student", goal: "talk", dailyMinutes: 15, hideName: hide } });
  }
}, 60_000);
afterAll(async () => { await app.close(); await db.close(); });

const as = (who?: string) => ({ origin: ORIGIN, ...(who ? { "x-test-user": who } : {}) });
const xp = (who: string, events: readonly object[]) => app.inject({ method: "POST", url: "/api/learner/xp", headers: as(who), payload: { events } });

describe("learner league", () => {
  it("XP is added once per event; sections pay a bonus once", async () => {
    const day = vnDay();
    expect((await xp("lg-1", [{ id: "e1", day, kind: "game", xp: 50 }, { id: "e2", day, kind: "review", xp: 20 }])).json()).toEqual({ added: 70 });
    expect((await xp("lg-1", [{ id: "e1", day, kind: "game", xp: 50 }])).json()).toEqual({ added: 0 });
    expect((await xp("lg-2", [{ id: "f1", day, kind: "speaking", xp: 100 }])).json()).toEqual({ added: 100 });
    const sec = (who: string) => app.inject({ method: "POST", url: "/api/learner/sections", headers: as(who), payload: { level: "2", topic: "an-uong" } });
    expect((await sec("lg-1")).json()).toEqual({ first: true });
    expect((await sec("lg-1")).json()).toEqual({ first: false });
  });

  it("the public league ranks by XP, hides hidden names, filters by level", async () => {
    const all: unknown = (await app.inject({ method: "GET", url: "/api/public/league?period=week" })).json();
    expect(all).toEqual({ total: 2, rows: [
      { rank: 1, name: null, level: "3", persona: "student", xp: 100, sections: 0, me: false },
      { rank: 2, name: "Bạn Một", level: "2", persona: "student", xp: 90, sections: 1, me: false },
    ] });
    const lv2: unknown = (await app.inject({ method: "GET", url: "/api/public/league?period=all&level=2" })).json();
    expect(lv2).toMatchObject({ total: 1, rows: [{ name: "Bạn Một", xp: 90 }] });
    expect(JSON.stringify(all)).not.toContain("example.test");
  });

  it("my rank is returned for the signed-in learner only", async () => {
    expect((await app.inject({ method: "GET", url: "/api/learner/league?period=week", headers: as("lg-1") })).json()).toEqual({ rank: 2, xp: 90, sections: 1, total: 2 });
    expect((await app.inject({ method: "GET", url: "/api/learner/league", headers: as() })).statusCode).toBe(401);
  });

  it("guests cannot send XP; malformed events are refused", async () => {
    expect((await app.inject({ method: "POST", url: "/api/learner/xp", headers: as(), payload: { events: [] } })).statusCode).toBe(401);
    expect((await xp("lg-1", [{ id: "bad id!", day: vnDay(), kind: "game", xp: 5 }])).statusCode).toBe(400);
    expect((await xp("lg-1", [{ id: "neg", day: vnDay(), kind: "game", xp: -5 }])).statusCode).toBe(400);
  });

  it("equal XP and sections share a rank", () => {
    const r = (xpv: number) => ({ name: "x", hsk_level: "1" as const, persona: "other" as const, week_xp: xpv, total_xp: xpv, sections: 0, is_me: false });
    expect(rankLeague([r(10), r(30), r(30)], "week").map((x) => x.rank)).toEqual([1, 1, 3]);
  });
});
