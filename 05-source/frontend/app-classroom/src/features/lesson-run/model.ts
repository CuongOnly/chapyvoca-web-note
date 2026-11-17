/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/model.ts
 * @purpose Chạy máy trạng thái lượt (domain) cho một phiên game: lượt mở khi game bốc thăm, chấm → answer.judged + points.awarded (checkAward, mã câu hỏi đang hiện), điểm tổ cộng dồn tăng dần, bộ câu hỏi "hỏi trước – gọi tên sau"; snapshot ổn định cho useSyncExternalStore
 * @exports LessonPhase, QuestionSnap, LessonSnapshot, LessonRun, LessonDeps, createLessonRun
 * @reuses lesson-run/participation, domain (createTurnRunner, checkAward, totalsFold, EventLog), schemas (parseWith, questionIdSchema), ./question-deck
 * @standards rule 1, rule 6 (chỉ cộng), UX-01..03, ALG (fold tăng dần, không tính lại cả nhật ký), SEC-03 (chỉ StudentPublic)
 * @change openspec/changes/lesson-questions
 */
import type { DrawResult, Question, QuestionId, StudentPublic, TeamId, TeamPublic } from "@classplay/contracts";
import { checkAward, createTurnRunner, totalsFold, type EventLog, type Judgement, type Totals, type TurnEvent, type TurnPhase } from "@classplay/domain";
import { parseWith, questionIdSchema } from "@classplay/schemas";
import { judgeOption } from "./answer-pick";
import type { LessonFlow } from "./lesson-options";
import { createQuestionDeck, type QuestionDeck, type QuestionView } from "./question-deck";

import { buildRecap, type Recap } from "../lesson-recap/model";
import { createParticipation, pickVolunteers } from "./participation";
/** Giai đoạn của lượt. */
export type LessonPhase = TurnPhase;

/** Câu hỏi đang hiện trên màn chiếu. */
export interface QuestionSnap { readonly view: Exclude<QuestionView, "none">; readonly question: Question; readonly index: number; readonly total: number }

/** Ảnh chụp cho giao diện (đối tượng mới chỉ khi có thay đổi). */
export interface LessonSnapshot {
  readonly phase: LessonPhase;
  readonly student: StudentPublic | null;
  readonly teams: readonly { readonly team: TeamPublic; readonly points: number }[];
  /** Lần cộng điểm gần nhất (để giao diện bật "+10"); `n` tăng mỗi lần. */
  readonly last: { readonly teamId: TeamId; readonly points: number; readonly n: number } | null;
  readonly question: QuestionSnap | null;
  /** Số câu chưa hỏi (0 khi chưa có ngân hàng câu hỏi). */
  readonly questionsLeft: number;
  /** Ô xung phong: học sinh ít được gọi nhất trước (volunteer-answers). */
  readonly volunteers: readonly StudentPublic[];
  /** Đáp án học sinh vừa bấm (chế độ quay chọn người → câu hỏi); null khi chưa bấm. */
  readonly picked: { readonly optionId: string; readonly correct: boolean } | null;
  /** Kết quả chấm gần nhất (để bắn pháo hoa khi đúng); `n` tăng mỗi lần. */
  readonly verdict: { readonly correct: boolean; readonly n: number } | null;
}

/** Lượt học của một phiên game. */
export interface LessonRun {
  onDraw(result: DrawResult): void;
  /** Học sinh xung phong (giáo viên chạm ô): ghi hand.raised và mở lượt ngay, không màn hồi hộp. */
  volunteer(studentId: StudentPublic["id"]): void;
  /** Tổng kết tiết (điểm tổ, ai được gọi, nhãn tích cực, ai chưa được gọi). */
  recap(): Recap;
  send(event: Exclude<TurnEvent, { readonly type: "DRAWN" }>): void;
  setQuestions(questions: readonly Question[]): void;
  nextQuestion(): void;
  collapseQuestion(): void;
  /** Học sinh bấm một đáp án của câu đang hiện (đang chấm): tự chấm đúng / tham gia. */
  answer(optionId: string): void;
  subscribe(listener: () => void): () => void;
  getSnapshot(): LessonSnapshot;
  dispose(): void;
}

/** Phụ thuộc của lesson-run. */
export interface LessonDeps {
  readonly log: EventLog;
  readonly students: readonly StudentPublic[];
  readonly teams: readonly TeamPublic[];
  /** Thời gian chờ màn công bố (đọc lúc mở lượt: theo độ hồi hộp của game, 0 khi giảm chuyển động). */
  readonly revealMs: () => number;
  readonly judgeMs?: number;
  /** Cách chạy lượt (đọc mỗi lượt): "pick-first" = chọn người xong tự hiện câu hỏi kế tiếp. */
  readonly flow?: () => LessonFlow;
}

const JUDGE_MS = 10_000;
const PICK_JUDGE_MS = 90_000; // có câu hỏi để đọc + bấm đáp án

/** Mã câu hỏi miệng cho lượt chưa có câu hỏi (deviceId:seq → ký tự hợp lệ). */
const oralQuestion = (drawId: string) => parseWith(questionIdSchema, `oral-${drawId.replace(/[^A-Za-z0-9_-]/gu, "-")}`.slice(0, 64));

/** Ghi kết quả chấm vào nhật ký (bỏ qua nếu dữ liệu không hợp lệ — không bao giờ ghi điểm âm). */
function record(log: EventLog, j: Judgement, teamOf: (id: Judgement["studentId"]) => TeamId | undefined, shown: QuestionId | undefined): void {
  const oral = oralQuestion(j.drawId);
  const questionId = shown ?? (oral.ok ? oral.value : undefined);
  if (!questionId) return;
  log.append("answer.judged", { questionId, studentId: j.studentId, verdict: j.verdict });
  const award = checkAward({ questionId, studentId: j.studentId, verdict: j.verdict, points: j.points, role: "primary" }, teamOf);
  if (award.ok) log.append("points.awarded", award.value);
}

/** Ảnh chụp câu hỏi của bộ đề. */
function questionSnap(deck: QuestionDeck): QuestionSnap | null {
  const q = deck.current();
  const view = deck.view();
  return q && view !== "none" ? { view, question: q, ...deck.position() } : null;
}

/** Điểm tổ cộng dồn từ nhật ký (fold tăng dần) + lần cộng gần nhất. */
function createTally(log: EventLog, onChange: () => void) {
  const s: { totals: Totals; last: LessonSnapshot["last"] } = { totals: totalsFold.initial, last: null };
  const stop = log.subscribe((e) => {
    if (e.type !== "points.awarded") return;
    s.totals = totalsFold.step(s.totals, e); // O(1) mỗi sự kiện
    s.last = { teamId: e.payload.teamId, points: e.payload.points, n: (s.last?.n ?? 0) + 1 };
    onChange();
  });
  return { state: s, stop };
}

/** Học sinh xung phong: ghi hand.raised rồi mở lượt (id lượt = thiết bị:seq của sự kiện). */
function raiseHand(log: EventLog, s: StudentPublic, runner: ReturnType<typeof createTurnRunner>): void {
  const e = log.append("hand.raised", { studentId: s.id });
  runner.send({ type: "DRAWN", drawId: e.deviceId + ":" + String(e.seq), studentId: s.id, ...(s.teamId ? { teamId: s.teamId } : {}) });
  runner.send({ type: "REVEALED" }); // không có màn hồi hộp: vào bước chấm ngay (Next không thể lọt xuống game)
}

/** Chế độ "quay chọn người → câu hỏi": vào bước chấm mà chưa có câu đang hỏi → hiện câu kế tiếp; nhớ đáp án bấm + kết quả chấm gần nhất. */
function createPicking(flow: () => LessonFlow, deck: () => QuestionDeck) {
  const s: { picked: LessonSnapshot["picked"]; verdict: LessonSnapshot["verdict"]; phase: LessonPhase } = { picked: null, verdict: null, phase: "idle" };
  const asking = (): boolean => flow() === "pick-first" && deck().remaining() > 0;
  return {
    state: s,
    /** Thời gian chấm: lâu hơn khi sắp hiện câu hỏi để đọc. */
    judgeMs: (): number => (asking() ? PICK_JUDGE_MS : JUDGE_MS),
    /** Gọi khi máy lượt đổi trạng thái. */
    onPhase(phase: LessonPhase): void {
      const entered = phase === "judging" && s.phase !== "judging";
      s.phase = phase;
      if (!entered) return;
      s.picked = null;
      const v = deck().view();
      if (asking() && v !== "full" && v !== "corner") deck().next();
    },
    onJudged(j: Judgement): void { s.verdict = { correct: j.verdict === "correct", n: (s.verdict?.n ?? 0) + 1 }; },
    /** Học sinh bấm đáp án: nhớ lựa chọn TRƯỚC khi chấm (ảnh chụp sau chấm đã có nó) rồi gửi lệnh chấm. */
    answer(optionId: string, phase: LessonPhase, send: (type: "CORRECT" | "PARTICIPATED") => void): void {
      const p = pickedOf(optionId, phase, deck().current(), s.picked);
      if (!p) return;
      s.picked = p;
      send(p.correct ? "CORRECT" : "PARTICIPATED");
    },
  };
}

/** Đáp án bấm có được chấm không: chỉ khi đang chấm, câu chấm được bằng bấm, chưa bấm lần nào (null = bỏ qua). Đúng → CORRECT, sai → PARTICIPATED (vẫn có điểm tham gia, rule 6). */
function pickedOf(optionId: string, phase: LessonPhase, q: Question | null, already: LessonSnapshot["picked"]): NonNullable<LessonSnapshot["picked"]> | null {
  if (phase !== "judging" || !q || already) return null;
  const correct = judgeOption(q, optionId);
  return correct === null ? null : { optionId, correct };
}

/** Tạo lượt học trên nhật ký `deps.log`. */
export function createLessonRun(deps: LessonDeps): LessonRun {
  const byId = new Map(deps.students.map((s) => [s.id, s]));
  const teamOf = (id: Judgement["studentId"]): TeamId | undefined => byId.get(id)?.teamId;
  const listeners = new Set<() => void>();
  const notify = (): void => { snap = build(); for (const l of listeners) l(); };
  let deck = createQuestionDeck([], deps.log, notify);
  const tally = createTally(deps.log, notify);
  const people = createParticipation(deps.log, notify);
  const pick = createPicking(deps.flow ?? (() => "ask-first"), () => deck);
  const onJudged = (j: Judgement): void => { record(deps.log, j, teamOf, deck.current()?.id); pick.onJudged(j); deck.reveal(); };
  const runner = createTurnRunner({ revealMs: deps.revealMs, judgeMs: deps.judgeMs ?? pick.judgeMs, onJudged });
  const teamPoints = (): LessonSnapshot["teams"] => deps.teams.map((team) => ({ team, points: tally.state.totals.teams.get(team.id) ?? 0 }));
  function build(): LessonSnapshot {
    const turn = runner.turn();
    return {
      phase: runner.phase(), student: turn ? (byId.get(turn.studentId) ?? null) : null, last: tally.state.last,
      teams: teamPoints(), question: questionSnap(deck), questionsLeft: deck.remaining(),
      volunteers: pickVolunteers(deps.students, people.counts()), picked: pick.state.picked, verdict: pick.state.verdict,
    };
  }
  let snap = build();
  const unsubRunner = runner.subscribe(() => { pick.onPhase(runner.phase()); notify(); });
  return {
    onDraw(r) { const s = byId.get(r.studentId); if (s) runner.send({ type: "DRAWN", drawId: r.drawId, studentId: s.id, ...(s.teamId ? { teamId: s.teamId } : {}) }); },
    volunteer(id) { const s = byId.get(id); if (s) raiseHand(deps.log, s, runner); },
    recap: () => buildRecap(deps.students, teamPoints(), people.counts()),
    send(e) { runner.send(e); },
    setQuestions(list) { deck = createQuestionDeck(list, deps.log, notify); notify(); },
    nextQuestion() { deck.next(); },
    collapseQuestion() { deck.collapse(); },
    answer(optionId) { pick.answer(optionId, runner.phase(), (type) => { runner.send({ type }); }); },
    subscribe(l) { listeners.add(l); return () => { listeners.delete(l); }; },
    getSnapshot: () => snap,
    dispose() { unsubRunner(); tally.stop(); people.stop(); runner.stop(); listeners.clear(); },
  };
}
