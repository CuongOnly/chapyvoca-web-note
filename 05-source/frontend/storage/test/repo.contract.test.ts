/**
 * @file 05-source/frontend/storage/test/repo.contract.test.ts
 * @purpose MỘT bộ test hợp đồng chạy trên cả kho memory VÀ Dexie (tái dùng)
 * @exports -
 * @reuses test/fixtures
 * @standards CC-13, TS-03 (chỉ dữ liệu giả)
 * @change openspec/changes/storage-local
 */
import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { createDb, createDexieRepos, createMemoryRepos, type Repos } from "../src/index";
import { sampleClass, sampleEvent, sampleQuestion } from "./fixtures";

const stores: readonly [string, () => Repos][] = [
  ["memory", () => createMemoryRepos()],
  ["dexie", () => createDexieRepos(createDb(`data-${String(Math.random())}`))],
];

describe.each(stores)("ClassRepo (%s)", (_name, make) => {
  it("save → get returns an equal record; list shows the summary newest first", async () => {
    const { classes } = make();
    expect((await classes.save(sampleClass("a", 1))).ok).toBe(true);
    expect((await classes.save(sampleClass("b", 2))).ok).toBe(true);
    expect(await classes.get("a")).toEqual(sampleClass("a", 1));
    const list = await classes.list();
    expect(list.map((c) => c.id)).toEqual(["b", "a"]);
    expect(list.at(0)).toEqual({ id: "b", name: "Lớp 3A", gradeBand: "g3-5", studentCount: 3, updatedAt: 2 });
  });

  it("invalid records are refused and change nothing", async () => {
    const { classes } = make();
    const bad = { ...sampleClass(), password: "x" };
    const r = await classes.save(bad);
    expect(r.ok).toBe(false);
    expect(await classes.list()).toEqual([]);
  });

  it("students pointing at unknown teams are refused", async () => {
    const { classes } = make();
    const c = sampleClass();
    const r = await classes.save({ ...c, students: [{ id: "s9", code: "HS9", fullName: "A B", displayName: "B", avatarId: "x", teamId: "nope" }] });
    expect(r.ok).toBe(false);
  });

  it("remove deletes; returned records are copies", async () => {
    const { classes } = make();
    await classes.save(sampleClass("a"));
    const got = await classes.get("a");
    if (!got) throw new Error("missing");
    expect(Object.isFrozen(got) || got !== (await classes.get("a"))).toBe(true);
    await classes.remove("a");
    expect(await classes.get("a")).toBeUndefined();
  });
});

describe.each(stores)("EventRepo (%s)", (_name, make) => {
  it("append is idempotent on deviceId+seq and listBySession is HLC ordered", async () => {
    const { events } = make();
    expect(await events.append([sampleEvent(2, 20), sampleEvent(1, 10)])).toEqual({ ok: true, value: 2 });
    expect(await events.append([sampleEvent(1, 10)])).toEqual({ ok: true, value: 0 });
    await events.append([sampleEvent(0, 5, "phien-khac")]);
    const list = await events.listBySession("phien-1");
    expect(list.map((e) => e.seq)).toEqual([1, 2]);
  });

  it("a batch with one bad event stores nothing", async () => {
    const { events } = make();
    const r = await events.append([sampleEvent(1, 10), { ...sampleEvent(2, 20), type: "hack" }]);
    expect(r.ok).toBe(false);
    expect(await events.listBySession("phien-1")).toEqual([]);
  });

  it("unsynced returns oldest first and skips synced ones", async () => {
    const { events } = make();
    await events.append([sampleEvent(1, 10), sampleEvent(2, 20), sampleEvent(3, 30)]);
    await events.markSynced([{ deviceId: "may-1", seq: 2 }]);
    expect((await events.unsynced(10)).map((e) => e.seq)).toEqual([1, 3]);
    expect((await events.unsynced(1)).map((e) => e.seq)).toEqual([1]);
  });
});

describe.each(stores)("EventRepo ordering after sync (%s)", (_name, make) => {
  it("new events after markSynced still come after older unsynced ones", async () => {
    const { events } = make();
    await events.append([sampleEvent(1, 10), sampleEvent(2, 20), sampleEvent(3, 30)]);
    await events.markSynced([{ deviceId: "may-1", seq: 1 }]);
    await events.append([sampleEvent(4, 40)]);
    expect((await events.unsynced(10)).map((e) => e.seq)).toEqual([2, 3, 4]);
  });

  it("oversized batches are refused; bad limits are clamped", async () => {
    const { events } = make();
    const big = Array.from({ length: 1001 }, (_, i) => sampleEvent(i, i));
    expect((await events.append(big)).ok).toBe(false);
    await events.append([sampleEvent(1, 10), sampleEvent(2, 20)]);
    expect(await events.unsynced(Number.NaN)).toHaveLength(1);
    expect(await events.unsynced(-5)).toHaveLength(1);
  });
});

describe.each(stores)("QuestionRepo (%s)", (_name, make) => {
  it("putMany validates, get/list read back", async () => {
    const { questions } = make();
    expect(await questions.putMany([sampleQuestion("q-1"), sampleQuestion("q-2")])).toEqual({ ok: true, value: 2 });
    expect((await questions.get("q-2"))?.id).toBe("q-2");
    expect((await questions.list()).map((q) => q.id).sort()).toEqual(["q-1", "q-2"]);
    expect((await questions.putMany([{ ...sampleQuestion("q-3"), kind: "essay" }])).ok).toBe(false);
    expect(await questions.get("q-3")).toBeUndefined();
  });
  it("remove deletes only the given ids and counts what existed", async () => {
    const { questions } = make();
    await questions.putMany([sampleQuestion("q-1"), sampleQuestion("q-2")]);
    expect(await questions.remove(["q-1", "q-missing"])).toBe(1);
    expect((await questions.list()).map((q) => q.id)).toEqual(["q-2"]);
  });
});

describe("Class data survives reloads", () => {
  it("a second Dexie repo on the same database reads the saved class", async () => {
    const name = `data-reload-${String(Math.random())}`;
    await createDexieRepos(createDb(name)).classes.save(sampleClass("a"));
    expect(await createDexieRepos(createDb(name)).classes.get("a")).toEqual(sampleClass("a"));
  });
});

describe.each(stores)("SyncRepo (%s)", (_name, make) => {
  it("records lessons and stores class links (sync-v1)", async () => {
    const { sync } = make();
    expect(await sync.lessonOf("s1")).toBeUndefined();
    await sync.recordLesson({ sessionId: "s1", classId: "c1", startedAt: 5 });
    expect(await sync.lessonOf("s1")).toEqual({ sessionId: "s1", classId: "c1", startedAt: 5 });
    const link = { classId: "c1", serverClassId: "6f1c7a3e-0000-4000-8000-000000000001", students: { st1: "x" }, teams: { t1: "y" }, sessions: { s1: "z" } };
    await sync.saveLink(link);
    expect(await sync.linkOf("c1")).toEqual(link);
  });
});
