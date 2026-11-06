/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-recap/model.ts
 * @purpose Tổng kết ≤ 30 giây sau tiết (chỉ logic): điểm tổ, ai được gọi bao nhiêu lần + nhãn đóng góp tích cực, ai chưa được gọi (để lần sau ưu tiên)
 * @exports RecapTag, RecapRow, Recap, buildRecap
 * @reuses contracts (StudentPublic, TeamPublic), lesson-run/participation (Counts)
 * @standards UX-02 (chi tiết để sau tiết), UX-06 (không nhãn tiêu cực), rule 6
 * @change openspec/changes/volunteer-answers
 */
import type { StudentPublic, TeamPublic } from "@classplay/contracts";
import type { Counts } from "../lesson-run/participation";

/** Nhãn đóng góp (chỉ tích cực). */
export type RecapTag = "volunteer" | "correct" | "first-time";

/** Một dòng tổng kết. */
export interface RecapRow { readonly student: StudentPublic; readonly called: number; readonly tags: readonly RecapTag[] }

/** Tổng kết sau tiết. */
export interface Recap {
  readonly teams: readonly { readonly team: TeamPublic; readonly points: number }[];
  readonly rows: readonly RecapRow[];
  readonly notCalled: readonly StudentPublic[];
}

/** Nhãn của một học sinh. */
function tagsOf(c: Readonly<Counts>): RecapTag[] {
  const tags: RecapTag[] = [];
  if (c.volunteered > 0) tags.push("volunteer");
  if (c.correct > 0) tags.push("correct");
  if (c.called === 1) tags.push("first-time");
  return tags;
}

/** Dựng tổng kết từ bộ đếm tham gia. */
export function buildRecap(students: readonly StudentPublic[], teams: Recap["teams"], counts: ReadonlyMap<string, Readonly<Counts>>): Recap {
  const rows = students.flatMap((student): RecapRow[] => {
    const c = counts.get(student.id);
    return c && c.called > 0 ? [{ student, called: c.called, tags: tagsOf(c) }] : [];
  });
  return { teams, rows, notCalled: students.filter((s) => (counts.get(s.id)?.called ?? 0) === 0) };
}
