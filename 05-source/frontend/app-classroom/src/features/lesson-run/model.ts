/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/model.ts
 * @purpose Chạy máy trạng thái lượt (domain) cho một phiên game: lượt mở khi game bốc thăm, chấm → answer.judged + points.awarded (checkAward), điểm tổ cộng dồn tăng dần; snapshot ổn định cho useSyncExternalStore
 * @exports LessonPhase, LessonSnapshot, LessonRun, LessonDeps, createLessonRun
 * @reuses domain (createTurnRunner, checkAward, totalsFold, EventLog), schemas (parseWith, questionIdSchema)
 * @standards rule 1, rule 6 (chỉ cộng), UX-01..03, ALG (fold tăng dần, không tính lại cả nhật ký), SEC-03 (chỉ StudentPublic)
 * @change openspec/changes/turn-flow
 */
import type { DrawResult, StudentPublic, TeamId, TeamPublic } from "@classplay/contracts";
import { checkAward, createTurnRunner, totalsFold, type EventLog, type Judgement, type Totals, type TurnEvent, type TurnPhase } from "@classplay/domain";
import { parseWith, questionIdSchema } from "@classplay/schemas";

/** Giai đoạn của lượt. */
export type LessonPhase = TurnPhase;

/** Ảnh chụp cho giao diện (đối tượng mới chỉ khi có thay đổi). */
export interface LessonSnapshot {
  readonly phase: LessonPhase;
  readonly student: StudentPublic | null;
  readonly teams: readonly { readonly team: TeamPublic; readonly points: number }[];
  /** Lần cộng điểm gần nhất (để giao diện bật "+10"); `n` tăng mỗi lần. */
  readonly last: { readonly teamId: TeamId; readonly points: number; readonly n: number } | null;
}

/** Lượt học của một phiên game. */
export interface LessonRun {
  onDraw(result: DrawResult): void;
  send(event: Exclude<TurnEvent, { readonly type: "DRAWN" }>): void;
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
}

const JUDGE_MS = 10_000;

/** Mã câu hỏi miệng cho lượt chưa có câu hỏi (deviceId:seq → ký tự hợp lệ). */
const oralQuestion = (drawId: string) => parseWith(questionIdSchema, `oral-${drawId.replace(/[^A-Za-z0-9_-]/gu, "-")}`.slice(0, 64));

/** Ghi kết quả chấm vào nhật ký (bỏ qua nếu dữ liệu không hợp lệ — không bao giờ ghi điểm âm). */
function record(log: EventLog, j: Judgement, teamOf: (id: Judgement["studentId"]) => TeamId | undefined): void {
  const q = oralQuestion(j.drawId);
  if (!q.ok) return;
  log.append("answer.judged", { questionId: q.value, studentId: j.studentId, verdict: j.verdict });
  const award = checkAward({ questionId: q.value, studentId: j.studentId, verdict: j.verdict, points: j.points, role: "primary" }, teamOf);
  if (award.ok) log.append("points.awarded", award.value);
}

/** Tạo lượt học trên nhật ký `deps.log`. */
export function createLessonRun(deps: LessonDeps): LessonRun {
  const byId = new Map(deps.students.map((s) => [s.id, s]));
  const teamOf = (id: Judgement["studentId"]): TeamId | undefined => byId.get(id)?.teamId;
  const listeners = new Set<() => void>();
  let totals: Totals = totalsFold.initial;
  let last: LessonSnapshot["last"] = null;
  const runner = createTurnRunner({ revealMs: deps.revealMs, judgeMs: deps.judgeMs ?? JUDGE_MS, onJudged: (j) => { record(deps.log, j, teamOf); } });
  let snap = build();
  function build(): LessonSnapshot {
    const turn = runner.turn();
    return { phase: runner.phase(), student: turn ? (byId.get(turn.studentId) ?? null) : null, teams: deps.teams.map((team) => ({ team, points: totals.teams.get(team.id) ?? 0 })), last };
  }
  const notify = (): void => { snap = build(); for (const l of listeners) l(); };
  const unsubLog = deps.log.subscribe((e) => {
    if (e.type !== "points.awarded") return;
    totals = totalsFold.step(totals, e); // fold tăng dần: O(1) mỗi sự kiện
    last = { teamId: e.payload.teamId, points: e.payload.points, n: (last?.n ?? 0) + 1 };
    notify(); // điểm đổi → giao diện cập nhật ngay, không phụ thuộc thứ tự chuyển trạng thái
  });
  const unsubRunner = runner.subscribe(notify);
  return {
    onDraw(r) { const s = byId.get(r.studentId); if (s) runner.send({ type: "DRAWN", drawId: r.drawId, studentId: s.id, ...(s.teamId ? { teamId: s.teamId } : {}) }); },
    send(e) { runner.send(e); },
    subscribe(l) { listeners.add(l); return () => { listeners.delete(l); }; },
    getSnapshot: () => snap,
    dispose() { unsubRunner(); unsubLog(); runner.stop(); listeners.clear(); },
  };
}
