/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/learned-summary.tsx
 * @purpose "Thành tích học tập" của người học (trang cá nhân): tổng số mục đã học (đúng ≥ 1 lần ở bất kỳ đâu) · đã thuộc · XP · chuỗi ngày, rồi thanh tiến độ % của từng góc (từ vựng HSK, ngữ pháp, ly hợp, lượng từ, thương mại, mẫu câu) — chạm một góc để học tiếp các mục chưa học
 * @exports LearnedSummary
 * @reuses corner-progress, learn-tabs, shared/{progress-meter,zh-store}, app/learner (useLearnerTotals), site/site-link, learn-t
 * @standards UX-01, WCAG (chữ + số, không chỉ màu), MOB
 * @change openspec/changes/add-learned-progress
 */
import { useMemo, type ReactNode } from "react";
import { useLearnerTotals } from "../../app/learner";
import { useT } from "../../app/shell-context";
import { ProgressMeter } from "../shared/progress-meter";
import { useLoad, zhPacks } from "../shared/zh-store";
import { SiteLink } from "../site/site-link";
import { cornerProgress, cornerTotal, useCornerProgress } from "./corner-progress";
import { useLearnT } from "./learn-t";
import { LEARN_TABS } from "./learn-tabs";

/** Bảng thành tích. */
export function LearnedSummary(): ReactNode {
  const t = useT();
  const lt = useLearnT();
  const totals = useLearnerTotals();
  const manifest = useLoad("manifest", () => zhPacks().manifest());
  const all = useCornerProgress();
  const corners = useMemo(() => (manifest.state === "ready" && all ? LEARN_TABS.filter((x) => x.view !== "reading" && x.view !== "speaking").map((tab) => ({ tab, total: cornerTotal(manifest.value, tab), p: cornerProgress(manifest.value, tab, all) })) : []), [manifest, all]);
  return (
    <section className="ln-panel ln-summary" aria-labelledby="ln-summary-h" data-testid="learned-summary">
      <h2 id="ln-summary-h" className="hm-title">🏆 {lt("summary.title")}</h2>
      <dl className="ln-summary__stats">
        <div><dt>{lt("summary.learned")}</dt><dd data-testid="summary-learned">{totals?.learned ?? 0}</dd></div>
        <div><dt>{lt("summary.memorized")}</dt><dd>{totals?.memorized ?? 0}</dd></div>
        <div><dt>XP</dt><dd>{totals?.xp ?? 0}</dd></div>
        <div><dt>{lt("summary.streak")}</dt><dd>{totals?.streak ?? 0}</dd></div>
      </dl>
      <ul className="ln-summary__corners">
        {corners.map(({ tab, total, p }) => (
          <li key={tab.slug}>
            <SiteLink href={`/hoc/${tab.slug}`} className="ln-summary__corner">
              <ProgressMeter size="sm" done={p.learned} total={total} label={`${t(tab.key)} · ${lt("progress.corner", { done: p.learned, total })}`} sub={lt("progress.memorized", { n: p.memorized })} />
            </SiteLink>
          </li>
        ))}
      </ul>
      <p className="hm-note">{lt("summary.note")}</p>
    </section>
  );
}
