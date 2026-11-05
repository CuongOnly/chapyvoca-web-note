/**
 * @file 05-source/shared/domain/src/turn/turn-policy.ts
 * @purpose Chính sách chấm một lượt: điểm chỉ cộng (đúng +10, tham gia +2), lựa chọn → Verdict; không có nhánh trừ điểm hay chữ tiêu cực
 * @exports POINTS, TurnChoice, Turn, Judgement, judgementOf
 * @reuses contracts (StudentId, TeamId, Verdict)
 * @standards rule 6 (chỉ cộng), UX-06 (không phạt), CC-04
 * @change openspec/changes/turn-flow
 */
import type { StudentId, TeamId, Verdict } from "@classplay/contracts";

/** Điểm mỗi kết quả (không âm). */
export const POINTS = { correct: 10, participated: 2 } as const;

/** Lựa chọn của giáo viên (hoặc mặc định khi hết giờ). */
export type TurnChoice = "correct" | "participated" | "timeout";

/** Lượt đang chờ chấm. */
export interface Turn { readonly drawId: string; readonly studentId: StudentId; readonly teamId?: TeamId }

/** Kết quả chấm một lượt (host ghi thành answer.judged + points.awarded). */
export interface Judgement extends Turn { readonly verdict: Verdict; readonly points: number }

const VERDICT: Readonly<Record<TurnChoice, Verdict>> = { correct: "correct", participated: "partial", timeout: "timeout" };

/** Chấm lượt `turn` theo lựa chọn `choice`. */
export function judgementOf(turn: Turn, choice: TurnChoice): Judgement {
  const points = choice === "correct" ? POINTS.correct : POINTS.participated;
  const verdict = choice === "correct" ? VERDICT.correct : choice === "participated" ? VERDICT.participated : VERDICT.timeout;
  return { ...turn, verdict, points };
}
