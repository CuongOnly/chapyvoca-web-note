/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/test/pick-first.dom.test.ts
 * @purpose Chế độ "quay chọn người → hiện câu hỏi": chọn xong người → câu kế tiếp tự hiện toàn màn; bấm đáp án đúng → chấm đúng + điểm đúng + kết quả "đúng" (pháo hoa); bấm sai → điểm tham gia (không âm) + kết quả "sai" + hiện đáp án; bấm lần hai không tính; chế độ cũ "hỏi trước" không tự hiện câu; tuỳ chọn lưu hỏng → mặc định; chấm theo phương án trắc nghiệm / Đúng–Sai
 * @exports -
 * @reuses lesson-run/{model,answer-pick,lesson-options}
 * @standards CC-13, rule 6 (sai vẫn có điểm tham gia, không điểm âm)
 * @change openspec/changes/add-lesson-pick-first
 */
import type { DrawResult, Question, StudentId, TeamId } from "@classplay/contracts";
import { createEventLog, createFixedClock, POINTS } from "@classplay/domain";
import { questionSchema } from "@classplay/schemas";
import { describe, expect, it } from "vitest";
import { judgeOption, pickOptions } from "../answer-pick";
import { DEFAULT_LESSON_OPTIONS, parseLessonOptions, type LessonFlow } from "../lesson-options";
import { createLessonRun } from "../model";

const sid = (s: string): StudentId => s as StudentId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake
const tid = (s: string): TeamId => s as TeamId; // eslint-disable-line @typescript-eslint/consistent-type-assertions -- test fake
const base = { subject: "math", gradeBand: "g3-5", difficulty: 1, bloom: "remember", source: "sample", explanation: { text: "Vì 2 + 2 = 4.\nDòng hai.", format: "plain" } };
const mcq = (id: string): Question => questionSchema.parse({
  ...base, id, kind: "mcq", prompt: { text: `Câu ${id}\n2 + 2 = ?`, format: "plain" },
  options: [{ id: "a", text: { text: "3", format: "plain" } }, { id: "b", text: { text: "4\n(bốn)", format: "plain" } }], correctOptionIds: ["b"],
});
const tf = questionSchema.parse({ ...base, id: "tf1", kind: "truefalse", answer: false, prompt: { text: "Mặt trời quay quanh Trái Đất.", format: "plain" } });
const tick = (ms: number) => new Promise((r) => { setTimeout(r, ms); });

function setup(flow: LessonFlow) {
  const log = createEventLog({ deviceId: "dev-1", sessionId: "ses-1", clock: createFixedClock(1_000, 1) });
  const run = createLessonRun({
    log, revealMs: () => 0, flow: () => flow,
    students: [{ id: sid("s1"), displayName: "An", avatarId: "capy-1", teamId: tid("t1") }],
    teams: [{ id: tid("t1"), name: "Tổ 1", colorToken: "primary" }],
  });
  run.setQuestions([mcq("q1"), mcq("q2")]);
  const draw = (n: number): DrawResult => ({ drawId: `dev-1:${String(n)}`, studentId: sid("s1"), mode: "balanced", probability: 1 });
  return { log, run, draw };
}

describe("Spin to pick, then ask", () => {
  it("shows the next question as soon as a student is picked; a right answer scores and celebrates", async () => {
    const { log, run, draw } = setup("pick-first");
    expect(run.getSnapshot().question).toBeNull();
    run.onDraw(draw(1));
    await tick(5);
    expect(run.getSnapshot().phase).toBe("judging");
    expect(run.getSnapshot().question).toMatchObject({ view: "full", index: 1 });
    run.answer("b");
    const s = run.getSnapshot();
    expect(s.picked).toEqual({ optionId: "b", correct: true });
    expect(s.verdict).toEqual({ correct: true, n: 1 });
    expect(s.question?.view).toBe("answer");
    expect(s.teams.at(0)?.points).toBe(POINTS.correct);
    expect(log.all().map((e) => e.type)).toEqual(["question.shown", "answer.judged", "points.awarded"]);
    run.dispose();
  });

  it("a wrong answer still earns participation points, shows the answer, and a second tap is ignored", async () => {
    const { run, draw } = setup("pick-first");
    run.onDraw(draw(1));
    await tick(5);
    run.answer("a");
    run.answer("b");
    const s = run.getSnapshot();
    expect(s.picked).toEqual({ optionId: "a", correct: false });
    expect(s.verdict?.correct).toBe(false);
    expect(s.teams.at(0)?.points).toBe(POINTS.participated);
    expect(POINTS.participated).toBeGreaterThan(0);
    run.onDraw(draw(2));
    await tick(5);
    expect(run.getSnapshot()).toMatchObject({ picked: null, question: { view: "full", index: 2 } });
    run.dispose();
  });

  it("ask-first keeps the old order: picking a student does not open a question", async () => {
    const { run, draw } = setup("ask-first");
    run.onDraw(draw(1));
    await tick(5);
    expect(run.getSnapshot().question).toBeNull();
    run.answer("b"); // không có câu → bỏ qua
    expect(run.getSnapshot().phase).toBe("judging");
    run.dispose();
  });

  it("judges multiple-choice and true/false taps; options keep their line breaks", () => {
    expect(judgeOption(mcq("x"), "b")).toBe(true);
    expect(judgeOption(mcq("x"), "a")).toBe(false);
    expect(judgeOption(mcq("x"), "z")).toBeNull();
    expect(judgeOption(tf, "false")).toBe(true);
    expect(judgeOption(tf, "true")).toBe(false);
    expect(pickOptions(tf).map((o) => o.id)).toEqual(["true", "false"]);
    expect(pickOptions(mcq("x")).at(1)?.text?.text).toBe("4\n(bốn)");
  });

  it("reads saved options safely", () => {
    expect(parseLessonOptions(JSON.stringify({ flow: "ask-first", confetti: false }))).toEqual({ flow: "ask-first", confetti: false });
    expect(parseLessonOptions("{bad json")).toEqual(DEFAULT_LESSON_OPTIONS);
    expect(parseLessonOptions(JSON.stringify({ flow: "other" }))).toEqual(DEFAULT_LESSON_OPTIONS);
  });
});
