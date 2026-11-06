/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/participation.ts
 * @purpose Tham gia trong tiết (fold tăng dần trên nhật ký): số lần mỗi học sinh được gọi/xung phong, câu đúng, ô xung phong (ít được gọi nhất trước); tổng kết nằm ở features/lesson-recap
 * @exports Counts, Participation, createParticipation, pickVolunteers, VOLUNTEER_TILES
 * @reuses domain (EventLog), contracts (StudentPublic, TeamPublic)
 * @standards ALG (incremental fold), UX-02 (tổng kết tuỳ chọn sau tiết), UX-06 (chỉ nhãn tích cực), rule 6
 * @change openspec/changes/volunteer-answers
 */
import type { StudentPublic } from "@classplay/contracts";
import type { EventLog } from "@classplay/domain";

/** Số ô xung phong tối đa. */
export const VOLUNTEER_TILES = 6;

/** Đếm theo học sinh. */
export interface Counts { called: number; volunteered: number; correct: number }

const CALLED: Counts = { called: 1, volunteered: 0, correct: 0 };
const VOLUNTEERED: Counts = { called: 1, volunteered: 1, correct: 0 };
const CORRECT: Counts = { called: 0, volunteered: 0, correct: 1 };

/** Bộ đếm tham gia của một tiết. */
export interface Participation { counts(): ReadonlyMap<string, Readonly<Counts>>; stop(): void }

/** Đếm dần từ nhật ký (mỗi sự kiện O(1)). */
export function createParticipation(log: EventLog, onChange: () => void): Participation {
  const counts = new Map<string, Counts>();
  const bump = (id: string, d: Readonly<Counts>): void => {
    const c = counts.get(id) ?? { called: 0, volunteered: 0, correct: 0 };
    counts.set(id, { called: c.called + d.called, volunteered: c.volunteered + d.volunteered, correct: c.correct + d.correct });
  };
  const stop = log.subscribe((e) => {
    if (e.type === "draw.made") bump(e.payload.studentId, CALLED);
    else if (e.type === "hand.raised") bump(e.payload.studentId, VOLUNTEERED);
    else if (e.type === "answer.judged" && e.payload.verdict === "correct") bump(e.payload.studentId, CORRECT);
    else return;
    onChange();
  });
  return { counts: () => counts, stop };
}

/** Ô xung phong: ít được gọi nhất trước (công bằng), giữ thứ tự danh sách khi bằng nhau. */
export function pickVolunteers(students: readonly StudentPublic[], counts: ReadonlyMap<string, Readonly<Counts>>, n = VOLUNTEER_TILES): readonly StudentPublic[] {
  return students.map((s, i) => ({ s, i, c: counts.get(s.id)?.called ?? 0 })).sort((a, b) => a.c - b.c || a.i - b.i).slice(0, n).map((x) => x.s);
}
