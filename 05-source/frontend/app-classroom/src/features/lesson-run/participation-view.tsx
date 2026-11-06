/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/participation-view.tsx
 * @purpose Thẻ "Xung phong" (bảng thiết lập, không chiếu lên): tối đa 6 ô học sinh ít được gọi nhất — chạm một ô rồi bấm Next/✓ là xong lượt; nút "Tổng kết tiết" mở bảng 30 giây (điểm tổ, ai được gọi + nhãn tích cực, ai chưa được gọi)
 * @exports VolunteerCard
 * @reuses lesson-run/model (LessonRun), app/shell-context
 * @standards UX-01 (≤ 1 thao tác mỗi lượt), UX-02 (chi tiết để sau tiết), UX-06 (không chữ tiêu cực), MOB (ô ≥ 56 px), rule 7
 * @change openspec/changes/volunteer-answers
 */
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useShell } from "../../app/shell-context";
import type { LessonRun } from "./model";
import type { Recap } from "../lesson-recap/model";
import { RecapDialog } from "../lesson-recap/view";

/** Thẻ xung phong của tiết đang chạy. */
export function VolunteerCard({ lesson }: { readonly lesson: LessonRun }): ReactNode {
  const { t } = useShell();
  const snap = useSyncExternalStore((l) => lesson.subscribe(l), () => lesson.getSnapshot());
  const dialog = useRef<HTMLDialogElement>(null);
  const [recap, setRecap] = useState<Recap | null>(null);
  const open = (): void => { setRecap(lesson.recap()); dialog.current?.showModal(); };
  const close = (): void => { dialog.current?.close(); setRecap(null); };
  return (
    <section className="cp-card cp-stack" aria-labelledby="vol-h" data-testid="volunteers">
      <h2 id="vol-h">{t("volunteer.title")}</h2>
      <p className="vol-hint">{t("volunteer.hint")}</p>
      <div className="vol-tiles">
        {snap.volunteers.map((s) => (
          <button key={s.id} type="button" className="cp-button vol-tile" aria-pressed={snap.student?.id === s.id} onClick={() => { lesson.volunteer(s.id); }}>
            ✋ {s.displayName}
          </button>
        ))}
      </div>
      <button type="button" className="cp-button cp-button--quiet" onClick={open} data-testid="recap-open">{t("volunteer.recap")}</button>
      <dialog ref={dialog} className="vol-dialog" aria-label={t("volunteer.recap")} onClose={() => { setRecap(null); }}>
        {recap && <RecapDialog recap={recap} onClose={close} />}
      </dialog>
    </section>
  );
}
