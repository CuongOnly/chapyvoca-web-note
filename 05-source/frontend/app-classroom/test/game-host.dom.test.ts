// @purpose Spec game-host: gắn/huỷ game không rò rỉ; chặn game khác phiên bản contract; điểm âm không vào nhật ký.
// @standards rule 1, rule 4, rule 6, CC-13
import type { GameEvent } from "@classplay/contracts";
import { createEventLog, createFixedClock, createSeededRng, expandSeed } from "@classplay/domain";
import { createLocalizer } from "@classplay/engine-kit";
import { questionIdSchema, studentIdSchema, teamIdSchema } from "@classplay/schemas";
import { describe, expect, it } from "vitest";
import { mountGame } from "../src/host/game-host";
import { fakeGame, fakeManifest, live } from "./fake-game";

function deps(container: HTMLElement, events: GameEvent[] = []) {
  const team = teamIdSchema.parse("t1");
  return {
    container,
    students: ["s1", "s2", "s3"].map((id) => ({ id: studentIdSchema.parse(id), displayName: id, avatarId: "a1", teamId: team })),
    teams: [{ id: team, name: "Tổ 1", colorToken: "primary" }],
    rng: createSeededRng(expandSeed(1)),
    clock: createFixedClock(0, 16),
    log: createEventLog({ deviceId: "dev", sessionId: "sess", clock: createFixedClock(0, 1) }),
    i18n: createLocalizer("vi", { catalog: { vi: {} } }),
    quality: { tier: "medium" as const, onChange: () => () => undefined },
    theme: { gradeBand: "g1-2" as const, intensity: "calm" as const, reducedMotion: true },
    onEvent: (e: GameEvent) => { events.push(e); },
  };
}

describe("Games mount and unmount without leaks", () => {
  it("Switch games twenty times", async () => {
    const container = document.createElement("div");
    for (let i = 0; i < 20; i += 1) {
      const r = await mountGame(fakeGame, deps(container));
      expect(r.ok).toBe(true);
      expect(container.childElementCount).toBe(1);
      if (r.ok) r.value.destroy();
      expect(container.childElementCount).toBe(0);
      expect(live.scopes).toBe(0);
    }
  });
});

describe("mount races and failures", () => {
  it("each mount owns its own root: destroying A never removes B's DOM", async () => {
    const container = document.createElement("div");
    const a = await mountGame(fakeGame, deps(container));
    const b = await mountGame(fakeGame, deps(container));
    if (!a.ok || !b.ok) throw new Error("setup");
    a.value.destroy();
    expect(container.childElementCount).toBe(1);
    expect(container.textContent).toContain("fake");
    b.value.destroy();
    expect(container.childElementCount).toBe(0);
  });

  it("aborting during mount releases the game and never starts it", async () => {
    const ctrl = new AbortController();
    let started = 0;
    const slow = Object.assign({}, fakeGame, {
      mount: (ctx: Parameters<typeof fakeGame.mount>[0]) => fakeGame.mount(ctx).then((inst) => {
        ctrl.abort();
        return { ...inst, start: () => { started += 1; return Promise.resolve(); } };
      }),
    });
    const container = document.createElement("div");
    const r = await mountGame(slow, deps(container), { signal: ctrl.signal });
    expect(r).toEqual({ ok: false, error: "aborted" });
    expect(started).toBe(0);
    expect(container.childElementCount).toBe(0);
    expect(live.scopes).toBe(0);
  });

  it("start() failure destroys the mounted instance", async () => {
    let destroyed = 0;
    const failing = Object.assign({}, fakeGame, {
      mount: (ctx: Parameters<typeof fakeGame.mount>[0]) => fakeGame.mount(ctx).then((inst) => ({
        ...inst, start: () => Promise.reject(new Error("start failed")), destroy: () => { destroyed += 1; inst.destroy(); },
      })),
    });
    const container = document.createElement("div");
    const errors: unknown[] = [];
    const r = await mountGame(failing, deps(container), { onError: (e) => { errors.push(e); } });
    expect(r).toEqual({ ok: false, error: "mount_failed" });
    expect(errors).toHaveLength(1);
    expect(destroyed).toBe(1);
    expect(container.childElementCount).toBe(0);
    expect(live.scopes).toBe(0);
  });
});

describe("Decisions are logged before games animate", () => {
  it("awards for unknown students are refused", async () => {
    const events: GameEvent[] = [];
    const d = deps(document.createElement("div"), events);
    const r = await mountGame(fakeGame, d);
    const ctx = live.lastContext;
    if (!ctx || !r.ok) throw new Error("setup");
    ctx.scores.award({ studentId: studentIdSchema.parse("ghost"), teamId: teamIdSchema.parse("t1"), questionId: questionIdSchema.parse("q1"), verdict: "correct", points: 5, role: "primary" });
    expect(d.log.all().filter((e) => e.type === "points.awarded")).toHaveLength(0);
    expect(events).toContainEqual({ type: "game.error", code: "award.unknown_student", recoverable: true });
    r.value.destroy();
  });

  it("the game receives only StudentPublic fields", async () => {
    const d = deps(document.createElement("div"));
    const leaky = d.students.map((s) => Object.assign({}, s, { fullName: "Nguyễn Văn A", pin: "1234" }));
    const r = await mountGame(fakeGame, { ...d, students: leaky });
    const ctx = live.lastContext;
    if (!ctx || !r.ok) throw new Error("setup");
    expect(Object.keys(ctx.students.at(0) ?? {}).sort()).toEqual(["avatarId", "displayName", "id", "teamId"]);
    r.value.destroy();
  });

  it("Game built for another contract", async () => {
    let mounted = false;
    const other = Object.assign({}, fakeGame, {
      manifest: Object.assign({}, fakeManifest, { contractVersion: 1 }), // game cũ (hợp đồng v1) — host v2 từ chối (ADR-0020)
      mount: (ctx: Parameters<typeof fakeGame.mount>[0]) => { mounted = true; return fakeGame.mount(ctx); },
    });
    const r = await mountGame(other, deps(document.createElement("div")));
    expect(r).toEqual({ ok: false, error: "contract_mismatch" });
    expect(mounted).toBe(false);
  });

  it("Negative award from a game", async () => {
    const events: GameEvent[] = [];
    const d = deps(document.createElement("div"), events);
    const r = await mountGame(fakeGame, d);
    const ctx = live.lastContext;
    if (!ctx || !r.ok) throw new Error("setup");
    const first = d.students.at(0);
    if (!first) throw new Error("setup");
    ctx.scores.award({ studentId: first.id, questionId: questionIdSchema.parse("q1"), verdict: "correct", points: -1, role: "primary" });
    expect(d.log.all().filter((e) => e.type === "points.awarded")).toHaveLength(0);
    expect(events).toContainEqual({ type: "game.error", code: "award.negative_points", recoverable: true });
    r.value.destroy();
  });

  it("selection decides and logs draw.made before the game gets the result", async () => {
    const d = deps(document.createElement("div"));
    const r = await mountGame(fakeGame, d);
    const ctx = live.lastContext;
    if (!ctx || !r.ok) throw new Error("setup");
    const [pick] = ctx.selection.draw();
    expect(d.log.all().filter((e) => e.type === "draw.made")).toHaveLength(1);
    expect(d.students.map((s) => s.id)).toContain(pick?.studentId);
    r.value.destroy();
  });
});
