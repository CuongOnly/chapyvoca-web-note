/**
 * @file 05-source/backend/server/test/sync/outbox.int.test.ts
 * @purpose Spec sync-v1 đầu-cuối: bộ đồng bộ của api-client (kho bộ nhớ) gửi lên app thật (PGlite): tạo lớp + danh sách, ánh xạ id, tổng điểm tổ đúng; mất mạng SAU khi máy chủ đã lưu → gửi lại lưu 0 sự kiện mới và hàng đợi trống
 * @exports -
 * @reuses @classplay/api-client (flushOutbox), @classplay/storage (createMemoryRepos), test/helpers/test-app
 * @standards CC-13, TS-03 (synthetic data only), ALG-11, openspec sync-v1
 * @change openspec/changes/sync-v1
 */
import { flushOutbox } from "@classplay/api-client";
import { createMemoryRepos } from "@classplay/storage";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { as, startTestApp, type TestApp } from "../helpers/test-app";

let t: TestApp;
beforeAll(async () => { t = await startTestApp(); }, 60_000);
afterAll(async () => { await t.app.close(); await t.db.close(); });
afterEach(() => { vi.unstubAllGlobals(); });

const CLASS = {
  id: "lop-3a", name: "Lớp 3A", gradeBand: "g3-5", updatedAt: 1,
  teams: [{ id: "t1", name: "Tổ Cam", colorToken: "team-1" }, { id: "t2", name: "Tổ Xanh", colorToken: "team-2" }],
  students: [
    { id: "s1", code: "HS001", fullName: "Nguyễn Thuỳ Ái Nhiên", displayName: "Nhiên", avatarId: "capy-1", teamId: "t1", birthYear: 2016 },
    { id: "s2", code: "HS002", fullName: "Trần Minh Khôi", displayName: "Khôi", avatarId: "capy-2", teamId: "t2" },
  ],
};
const ev = (seq: number, type: string, payload: object) => ({ deviceId: "may-1", seq, hlc: { wallMs: 1_793_000_000_000 + seq, counter: 0 }, sessionId: "tiet-1", type, payload });

/** fetch → app.inject (cùng cookie/origin giả của giáo viên); `dropAfter` = trả lỗi mạng SAU khi máy chủ đã xử lý. */
function bridge(user: string, school: string, dropAfter?: (url: string) => boolean) {
  return vi.fn(async (url: string, init?: RequestInit) => {
    const body = typeof init?.body === "string" ? init.body : undefined;
    const res = await t.app.inject({ method: init?.method === "POST" ? "POST" : "GET", url, headers: { ...as(user, school), "content-type": "application/json" }, ...(body === undefined ? {} : { payload: body }) });
    if (dropAfter?.(url)) throw new TypeError("network down");
    return new Response(res.body, { status: res.statusCode, headers: { "content-type": "application/json" } });
  });
}

async function seeded() {
  const repos = createMemoryRepos();
  expect((await repos.classes.save(CLASS)).ok).toBe(true);
  await repos.sync.recordLesson({ sessionId: "tiet-1", classId: "lop-3a", startedAt: 1 });
  await repos.events.append([ev(1, "game.started", { gameId: "magic-wheel" }), ev(2, "draw.made", { studentId: "s1", mode: "balanced", probabilityPpm: 500_000 }),
    ev(3, "points.awarded", { questionId: "q-1", teamId: "t1", studentId: "s1", points: 10, role: "primary", verdict: "correct" }), ev(4, "hand.raised", { studentId: "s2" })]);
  return repos;
}

describe("sync-v1 outbox against the real server", () => {
  it("creates the class, maps ids and team totals match", async () => {
    const repos = await seeded();
    vi.stubGlobal("fetch", bridge("teacher-sync", t.schoolA));
    const r = await flushOutbox(repos);
    expect(r).toEqual({ ok: true, value: { sent: 3, localOnly: 1 } }); // hand.raised chỉ ở máy
    expect(await repos.events.unsynced(10)).toEqual([]);
    const link = await repos.sync.linkOf("lop-3a");
    const sessionId = link?.sessions["tiet-1"] ?? "";
    const totals = await t.app.inject({ method: "GET", url: "/api/reports/team-totals?sessionId=" + sessionId, headers: as("teacher-sync", t.schoolA) });
    expect(totals.json()).toEqual({ totals: [{ teamId: link?.teams["t1"], teamName: "Tổ Cam", points: 10 }] });
  });

  it("a drop after the server stored the batch: retry stores nothing new and the outbox empties", async () => {
    const repos = await seeded();
    vi.stubGlobal("fetch", bridge("teacher-drop", t.schoolB, (url) => url.endsWith("/events")));
    const first = await flushOutbox(repos);
    expect(first.ok).toBe(false);
    expect((await repos.events.unsynced(10)).length).toBe(4);
    vi.stubGlobal("fetch", bridge("teacher-drop", t.schoolB));
    expect(await flushOutbox(repos)).toEqual({ ok: true, value: { sent: 3, localOnly: 1 } });
    const sessionId = (await repos.sync.linkOf("lop-3a"))?.sessions["tiet-1"] ?? "";
    const timeline = await t.app.inject({ method: "GET", url: "/api/reports/sessions/" + sessionId + "/timeline", headers: as("teacher-drop", t.schoolB) }); // trường khác: (trường, thiết bị, seq) không đụng test trước
    expect(timeline.json<{ events: unknown[] }>().events).toHaveLength(3); // không nhân đôi
    expect(await repos.events.unsynced(10)).toEqual([]);
  }, 60_000); // gồm backoff thật của 5 lần thử lại
});
