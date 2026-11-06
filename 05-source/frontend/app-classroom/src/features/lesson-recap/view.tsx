/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-recap/view.tsx
 * @purpose Nội dung bảng tổng kết (trong <dialog> gốc: Esc đóng): điểm tổ, ai được gọi + nhãn tích cực, ai chưa được gọi; một nút Đóng
 * @exports RecapDialog
 * @reuses lesson-recap/model, app/shell-context
 * @standards UX-02, UX-06, rule 7, không chỉ dùng màu (tên tổ đi kèm chấm màu)
 * @change openspec/changes/volunteer-answers
 */
import type { ReactNode } from "react";
import { useShell } from "../../app/shell-context";
import type { Recap } from "./model";

/** Bảng tổng kết. */
export function RecapDialog({ recap, onClose }: { readonly recap: Recap; readonly onClose: () => void }): ReactNode {
  const { t } = useShell();
  return (
    <div className="vol-recap cp-stack" role="document" data-testid="recap">
      <h3>{t("volunteer.recap")}</h3>
      <ul className="vol-teams">{recap.teams.map(({ team, points }) => <li key={team.id}><span className="vol-dot" data-tone={team.colorToken} aria-hidden="true" />{team.name}: <strong>{points}</strong></li>)}</ul>
      <ul className="vol-rows">{recap.rows.map((r) => (
        <li key={r.student.id}>{r.student.displayName} — {t("volunteer.called", { n: r.called })}{r.tags.map((g) => <span key={g} className="lp-badge">{t("volunteer.tag." + g)}</span>)}</li>
      ))}</ul>
      {recap.notCalled.length > 0 && <p>{t("volunteer.notCalled")}: {recap.notCalled.map((s) => s.displayName).join(", ")}</p>}
      <button type="button" className="cp-button cp-button--primary" onClick={onClose}>{t("volunteer.close")}</button>
    </div>
  );
}
