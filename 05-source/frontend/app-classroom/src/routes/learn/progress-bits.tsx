/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/progress-bits.tsx
 * @purpose Tiến độ trong một góc học: thanh "Đã học X/Y {đơn vị} của HSK n · Z %" + "đã thuộc N", chip lọc Tất cả / Chưa học / Đã học / Cần ôn (kèm số), lối tắt "Học các mục chưa học" → Ôn tập; dùng cho từ vựng HSK, ly hợp, lượng từ, thương mại, ngữ pháp, mẫu câu
 * @exports LevelProgress, useStatusFilter
 * @reuses shared/progress-meter, learned-filter, learn-t, app/router, use-progress (ProgressApi)
 * @standards UX-01 (một hành động gợi ý), WCAG (radiogroup, chữ kèm số), MOB (chip ≥ 48 px)
 * @change openspec/changes/add-learned-progress
 */
import { useMemo, useState, type ReactNode } from "react";
import { navigate } from "../../app/router";
import { ProgressMeter } from "../shared/progress-meter";
import { countBy, filterBy, LEARN_FILTERS, type LearnFilter } from "./learned-filter";
import { useLearnT } from "./learn-t";
import type { ProgressApi } from "./use-progress";

/** Số mục của một bộ lọc. */
const countOf = (c: ReturnType<typeof countBy>, f: LearnFilter): number => (f === "all" ? c.all : f === "new" ? c.new : f === "learned" ? c.learned : c.review);

/** Bộ lọc trạng thái cho một danh sách (đổi lọc → về trang 1 do người gọi lo). */
export function useStatusFilter<T extends { readonly id: number }>(items: readonly T[], progress: ProgressApi): { readonly filter: LearnFilter; readonly setFilter: (f: LearnFilter) => void; readonly shown: readonly T[]; readonly counts: ReturnType<typeof countBy> } {
  const [filter, setFilter] = useState<LearnFilter>("all");
  const now = Date.now();
  const counts = useMemo(() => countBy(items.map((x) => x.id), progress.of, now), [items, progress]); // `now` đọc lại mỗi khi tiến độ đổi
  const shown = useMemo(() => filterBy(items, filter, progress.of, now), [items, filter, progress]);
  return { filter, setFilter, shown, counts };
}

/** Thanh tiến độ của cấp + chip lọc. */
export function LevelProgress({ level, unit, counts, filter, onFilter }: { readonly level: string; readonly unit: "word" | "grammar" | "sentence"; readonly counts: ReturnType<typeof countBy>; readonly filter: LearnFilter; readonly onFilter: (f: LearnFilter) => void }): ReactNode {
  const t = useLearnT();
  return (
    <section className="ln-progress" aria-label={t("progress.title")} data-testid="level-progress">
      <ProgressMeter done={counts.learned} total={counts.all} label={t(`progress.label.${unit}`, { done: counts.learned, total: counts.all, level })} sub={t("progress.sub", { memorized: counts.memorized, review: counts.review })} testId="level-meter" />
      <div className="ln-progress__row">
        <div className="ln-chips" role="radiogroup" aria-label={t("progress.filter")}>
          {LEARN_FILTERS.map((f) => (
            <button key={f} type="button" role="radio" aria-checked={filter === f} className="ln-chip" onClick={() => { onFilter(f); }} data-testid={`filter-${f}`}>
              {t(`progress.f.${f}`)} <span className="ln-chip__n">{countOf(counts, f)}</span>
            </button>
          ))}
        </div>
        {counts.new > 0 && <button type="button" className="hm-play ln-progress__go" onClick={() => { navigate("/on-tap"); }}>{t("progress.study")}</button>}
      </div>
    </section>
  );
}
