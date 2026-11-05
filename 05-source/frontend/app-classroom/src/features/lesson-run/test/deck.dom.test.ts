// @purpose Bộ câu hỏi của phiên: tiếp → toàn màn (ghi question.shown), thu gọn, chấm xong → hiện đáp án; chấm dùng mã câu hỏi thật; phím Tiếp thu gọn câu hỏi chứ không chạy game.
// @standards CC-13, TS-03 (dữ liệu giả), UX-01..03, rule 1
import type { DrawResult, Question, StudentId, TeamId } from "@classplay/contracts";
import { createEventLog, createFixedClock } from "@classplay/domain";
import { questionSchema } from "@classplay/schemas";
import { describe, expect, it } from "vitest";
import { bindJudgeKeys } from "../keys";
import { createLessonRun } from "../model";
import { createQuestionDeck } from "../question-deck";

const sid = (s: string): StudentId => s as StudentId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake
const tid = (s: string): TeamId => s as TeamId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake
const q = (id: string): Question => questionSchema.parse({
  id, subject: "math", gradeBand: "g3-5", difficulty: 1, bloom: "remember", source: "sample", kind: "truefalse", answer: true,
  prompt: { text: `Câu ${id}`, format: "plain" }, explanation: { text: "Vì vậy.", format: "plain" },
});
const tick = (ms: number) => new Promise((r) => { setTimeout(r, ms); });
const log = () => createEventLog({ deviceId: "dev-1", sessionId: "ses-1", clock: createFixedClock(1_000, 1) });

describe("Ask first, call after", () => {
  it("next → full + question.shown; collapse → corner; reveal → answer; end of deck → none", () => {
    const l = log();
    const deck = createQuestionDeck([q("q1"), q("q2")], l);
    expect(deck.view()).toBe("none");
    deck.next();
    expect([deck.view(), deck.current()?.id]).toEqual(["full", "q1"]);
    expect(l.all().map((e) => e.type)).toEqual(["question.shown"]);
    deck.collapse();
    expect(deck.view()).toBe("corner");
    deck.reveal();
    expect(deck.view()).toBe("answer");
    deck.next();
    deck.next();
    expect([deck.view(), deck.current(), deck.remaining()]).toEqual(["none", null, 0]);
  });
});

describe("Judging uses the shown question and reveals the answer", () => {
  it("award carries the question id and the deck shows the answer", async () => {
    const l = log();
    const run = createLessonRun({ log: l, revealMs: () => 0, judgeMs: 1000, students: [{ id: sid("s1"), displayName: "An", avatarId: "a", teamId: tid("t1") }], teams: [{ id: tid("t1"), name: "Tổ 1", colorToken: "primary" }] });
    run.setQuestions([q("q7")]);
    run.nextQuestion();
    run.collapseQuestion();
    const draw: DrawResult = { drawId: "dev-1:9", studentId: sid("s1"), mode: "balanced", probability: 1 };
    run.onDraw(draw);
    await tick(5);
    run.send({ type: "CORRECT" });
    const ids = l.all().flatMap((e) => (e.type === "points.awarded" || e.type === "answer.judged" ? [e.payload.questionId] : []));
    expect(ids).toEqual(["q7", "q7"]);
    expect(run.getSnapshot().question).toMatchObject({ view: "answer", question: { id: "q7" } });
    run.dispose();
  });
});

describe("The clicker moves the question aside", () => {
  it("PageDown while the question is full collapses it and never reaches the game", () => {
    const run = createLessonRun({ log: log(), revealMs: () => 0, students: [], teams: [] });
    run.setQuestions([q("q1")]);
    run.nextQuestion();
    const seen: string[] = [];
    const late = (e: KeyboardEvent): void => { seen.push(e.key); };
    window.addEventListener("keydown", late);
    const unbind = bindJudgeKeys(window, run);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "PageDown" }));
    expect(run.getSnapshot().question?.view).toBe("corner");
    expect(seen).toEqual([]);
    unbind();
    window.removeEventListener("keydown", late);
    run.dispose();
  });
});
