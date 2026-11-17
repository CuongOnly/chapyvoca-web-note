/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/test/model.dom.test.ts
 * @purpose lesson-run: lượt mở khi bốc thăm, chấm ghi answer.judged + points.awarded hợp lệ, điểm tổ cộng dồn, phím chỉ bị nuốt khi đang chấm
 * @exports -
 * @reuses domain (createEventLog, createFixedClock)
 * @standards CC-13, TS-03 (dữ liệu giả), UX-02, UX-03, rule 6
 * @change openspec/changes/turn-flow
 */
import type { DrawResult, StudentId, TeamId } from "@classplay/contracts";
import { createEventLog, createFixedClock, POINTS } from "@classplay/domain";
import { describe, expect, it } from "vitest";
import { bindJudgeKeys } from "../keys";
import { createLessonRun } from "../model";

const sid = (s: string): StudentId => s as StudentId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake
const tid = (s: string): TeamId => s as TeamId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake

function setup(revealMs = 0) {
  const log = createEventLog({ deviceId: "dev-1", sessionId: "ses-1", clock: createFixedClock(1_000, 1) });
  const run = createLessonRun({
    log, revealMs: () => revealMs, judgeMs: 50,
    students: [{ id: sid("s1"), displayName: "An", avatarId: "capy-1", teamId: tid("t1") }, { id: sid("s2"), displayName: "Bình", avatarId: "capy-2" }],
    teams: [{ id: tid("t1"), name: "Tổ 1", colorToken: "primary" }],
  });
  const draw = (s: string, n: number): DrawResult => ({ drawId: `dev-1:${String(n)}`, studentId: sid(s), mode: "balanced", probability: 0.5 });
  return { log, run, draw };
}
const tick = (ms: number) => new Promise((r) => { setTimeout(r, ms); });

describe("Judge with the presenter remote", () => {
  it("a draw opens a turn; CORRECT logs a positive award for the team", async () => {
    const { log, run, draw } = setup();
    run.onDraw(draw("s1", 1));
    await tick(5);
    expect(run.getSnapshot().phase).toBe("judging");
    expect(run.getSnapshot().student?.displayName).toBe("An");
    run.send({ type: "CORRECT" });
    expect(log.all().map((e) => e.type)).toEqual(["answer.judged", "points.awarded"]);
    expect(run.getSnapshot().teams).toEqual([{ team: { id: "t1", name: "Tổ 1", colorToken: "primary" }, points: POINTS.correct }]);
    expect(run.getSnapshot().last).toEqual({ teamId: "t1", points: POINTS.correct, n: 1 });
    run.dispose();
  });

  it("Next is swallowed only while judging", async () => {
    const { run, draw } = setup();
    const seen: string[] = [];
    const late = (e: KeyboardEvent): void => { seen.push(e.key); };
    window.addEventListener("keydown", late);
    const unbind = bindJudgeKeys(window, run);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "PageDown" }));
    expect(seen).toEqual(["PageDown"]); // không có lượt → phím tới game
    run.onDraw(draw("s1", 1));
    await tick(5);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "PageDown" }));
    expect(seen).toEqual(["PageDown"]); // đang chấm → bị nuốt
    expect(run.getSnapshot().phase).toBe("idle");
    run.onDraw(draw("s1", 2));
    await tick(5);
    const bar = document.createElement("div");
    bar.className = "lr-judge";
    const btn = document.createElement("button");
    bar.append(btn);
    document.body.append(bar);
    btn.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(run.getSnapshot().phase).toBe("judging"); // Enter trên nút của thanh chấm: nút tự xử lý
    const spin = document.createElement("button");
    document.body.append(spin);
    spin.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    expect(run.getSnapshot().phase).toBe("idle"); // Space trên nút khác (vd. "Quay") = chính xác, không quay thêm
    bar.remove();
    spin.remove();
    unbind();
    window.removeEventListener("keydown", late);
    run.dispose();
  });
});

describe("Lesson never blocks on the teacher", () => {
  it("no judgement → participated after the timeout; students without a team get no award", async () => {
    const { log, run, draw } = setup();
    run.onDraw(draw("s1", 1));
    await tick(80);
    expect(log.all().flatMap((e) => (e.type === "points.awarded" ? [e.payload.points] : []))).toEqual([POINTS.participated]);
    run.onDraw(draw("s2", 2));
    await tick(80);
    expect(log.all().filter((e) => e.type === "answer.judged")).toHaveLength(2);
    expect(log.all().filter((e) => e.type === "points.awarded")).toHaveLength(1);
    run.dispose();
  });
});

describe("Volunteers (volunteer-answers)", () => {
  it("a volunteer tile plus Next logs exactly one hand.raised and one answer.judged(correct), judging at once (no reveal)", () => {
    const { log, run } = setup(5_000); // màn hồi hộp dài: lượt xung phong phải bỏ qua
    run.volunteer(sid("s1"));
    expect(run.getSnapshot().phase).toBe("judging"); // đồng bộ: không có khoảng hở để Next lọt xuống game
    run.send({ type: "CORRECT" });
    const types = log.all().map((e) => e.type);
    expect(types.filter((x) => x === "hand.raised")).toHaveLength(1);
    expect(log.all().flatMap((e) => (e.type === "answer.judged" ? [e.payload.verdict] : []))).toEqual(["correct"]);
    run.dispose();
  });

  it("tiles put the least-called students first", async () => {
    const { log, run, draw } = setup();
    expect(run.getSnapshot().volunteers.map((s) => s.displayName)).toEqual(["An", "Bình"]);
    log.append("draw.made", { studentId: sid("s1"), mode: "balanced", probabilityPpm: 500_000 }); // game ghi lần bốc thăm
    run.onDraw(draw("s1", 1));
    await tick(5);
    expect(run.getSnapshot().volunteers.map((s) => s.displayName)).toEqual(["Bình", "An"]);
    run.dispose();
  });
});
