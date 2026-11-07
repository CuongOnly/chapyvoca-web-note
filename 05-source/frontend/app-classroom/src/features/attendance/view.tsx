/**
 * @file 05-source/frontend/app-classroom/src/features/attendance/view.tsx
 * @purpose Thẻ "Điểm danh" ở bảng thiết lập: lưới tên học sinh, chạm một lần để đánh "vắng" (gạch tên + chữ "vắng", không chỉ màu), dòng "Có mặt n/tổng"; bạn vắng không bao giờ được gọi tên
 * @exports AttendanceCard
 * @reuses attendance/model, routes/classroom/use-game (Roster), shell-context
 * @standards UX-01 (một chạm), MOB (≥ 48 px), rule 8 (trạng thái có chữ), WCAG aria-pressed
 * @change openspec/changes/attendance
 */
import type { ReactNode } from "react";
import { useT } from "../../app/shell-context";
import type { Roster } from "../../routes/classroom/use-game";
import { presentCount } from "./model";

/** Thẻ điểm danh. */
export function AttendanceCard({ roster, absent, onToggle }: { readonly roster: Roster; readonly absent: ReadonlySet<string>; readonly onToggle: (id: string) => void }): ReactNode {
  const t = useT();
  if (roster.students.length === 0) return null;
  return (
    <section className="cp-card cp-stack" aria-labelledby="att-h" data-testid="attendance">
      <h2 id="att-h">{t("attendance.title")}</h2>
      <p className="vol-hint" role="status">{t("attendance.count", { n: presentCount(roster, absent), total: roster.students.length })}</p>
      <ul className="att-grid">
        {roster.students.map((s) => {
          const away = absent.has(s.id);
          return (
            <li key={s.id}>
              <button type="button" className={away ? "cp-button att-chip is-away" : "cp-button att-chip"} aria-pressed={away} onClick={() => { onToggle(s.id); }} data-testid="attendance-chip">
                <span className="att-name">{s.displayName}</span>{away && <span className="att-tag">{t("attendance.absent")}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
