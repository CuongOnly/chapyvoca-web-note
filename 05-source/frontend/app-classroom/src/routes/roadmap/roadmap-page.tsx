/**
 * @file 05-source/frontend/app-classroom/src/routes/roadmap/roadmap-page.tsx
 * @purpose Trang Lộ trình học /lo-trinh: 2 tab riêng biệt cho Lộ trình thi HSK (Mở đầu → HSK 7–9, tính % thật từ SRS + cổng tiến độ) và Lộ trình Giao tiếp thực chiến 5 chặng (Phát âm → Đời sống → Phản xạ → 12 Ngành nghề → Thương mại)
 * @exports RoadmapPage
 * @reuses routes/shared/{level-gate,progress-meter,zh-store,zone-t}, routes/learn/corner-progress, routes/site/{site-layout,site-link}
 * @standards UX-01 (1 nút bước tiếp theo), WCAG (tablist/tabpanel), MOB (nút ≥ 48 px), PERFORMANCE §8 (chunk nạp lười riêng)
 * @change openspec/changes/upgrade-learning-ux-and-roadmap
 */
import { PROGRESS_LEVELS } from "@classplay/domain";
import { useState, type ReactNode } from "react";
import { useCornerProgress } from "../learn/corner-progress";
import { levelPercent, useLevelGate } from "../shared/level-gate";
import { ProgressMeter } from "../shared/progress-meter";
import { useLoad, zhPacks } from "../shared/zh-store";
import { useZoneT } from "../shared/zone-t";
import { SiteLayout } from "../site/site-layout";
import { SiteLink } from "../site/site-link";
import "../home/home.css";
import "../learn/learn.css";
import "./roadmap.css";
import en from "./i18n/en.json";
import vi from "./i18n/vi.json";

const CATALOG = { vi, en };
const FULL = 100;
type Track = "hsk" | "comm";

interface CommStage {
  readonly id: string;
  readonly links: readonly (readonly [string, string])[];
}

const COMM_STAGES: readonly CommStage[] = [
  { id: "1", links: [["/hoc/mo-dau", "rm.comm.1.a"], ["/hoc/luyen-noi", "rm.comm.1.b"]] },
  { id: "2", links: [["/hoc/mau-cau", "rm.comm.2.a"], ["/hoc/luyen-noi", "rm.comm.2.b"]] },
  { id: "3", links: [["/luyen-dich", "rm.comm.3.a"], ["/tro-choi", "rm.comm.3.b"]] },
  { id: "4", links: [["/nghe-nghiep", "rm.comm.4.a"], ["/hoc/mau-cau", "rm.comm.4.b"]] },
  { id: "5", links: [["/hoc/thuong-mai", "rm.comm.5.a"], ["/on-tap", "rm.comm.5.b"]] },
];

const HSK_STEPS: readonly (readonly [string, string])[] = [
  ["/hoc/tu-vung", "rm.step.vocab"],
  ["/hoc/ngu-phap", "rm.step.grammar"],
  ["/hoc/mau-cau", "rm.step.sentences"],
  ["/luyen-dich", "rm.step.translate"],
  ["/on-tap", "rm.step.review"],
];

/** Trạng thái hiển thị cho một cấp HSK. */
function stageMeta(open: boolean, isDone: boolean, isActive: boolean): { readonly stageCls: string; readonly badgeCls: string; readonly key: string } {
  if (!open) return { stageCls: "rm-stage rm-stage--locked", badgeCls: "rm-badge rm-badge--locked", key: "rm.status.locked" };
  if (isDone) return { stageCls: "rm-stage", badgeCls: "rm-badge rm-badge--done", key: "rm.status.done" };
  if (isActive) return { stageCls: "rm-stage rm-stage--active", badgeCls: "rm-badge rm-badge--active", key: "rm.status.active" };
  return { stageCls: "rm-stage", badgeCls: "rm-badge", key: "rm.status.open" };
}

/** Một chặng HSK trong lộ trình. */
function HskStageCard({ lvl, pct, open, isActive, lockNeed, lockPrev }: {
  readonly lvl: string; readonly pct: number; readonly open: boolean; readonly isActive: boolean; readonly lockNeed: number; readonly lockPrev: string | null;
}): ReactNode {
  const t = useZoneT(CATALOG);
  const meta = stageMeta(open, pct >= FULL, isActive);
  const status = !open && lockPrev ? t(meta.key, { need: lockNeed, prev: lockPrev }) : t(meta.key);
  return (
    <li className={meta.stageCls} data-testid={`roadmap-hsk-${lvl}`}>
      <div className="rm-stage__head">
        <h3 className="rm-stage__title">{t(`rm.hsk.${lvl}.title`)}</h3>
        <span className={meta.badgeCls}>{!open ? "🔒 " : ""}{status}</span>
      </div>
      <p className="rm-stage__desc">{t(`rm.hsk.${lvl}.desc`)}</p>
      <ProgressMeter size="sm" done={pct} total={FULL} label={t("rm.progress", { pct })} />
      <div className="rm-steps">
        {HSK_STEPS.map(([href, key]) => (
          open
            ? <SiteLink key={key} href={href} className="rm-step">{t(key)}</SiteLink>
            : <span key={key} className="rm-step rm-step--disabled" aria-disabled="true">🔒 {t(key)}</span>
        ))}
      </div>
    </li>
  );
}

/** Lộ trình thi HSK (Mở đầu → HSK 7–9). */
function HskTrack(): ReactNode {
  const t = useZoneT(CATALOG);
  const all = useCornerProgress();
  const gate = useLevelGate();
  const manifest = useLoad("manifest", () => zhPacks().manifest());
  const m = manifest.state === "ready" ? manifest.value : null;
  const pctOf = (lvl: string): number => (m && all ? levelPercent(m, lvl, all) : 0);
  const activeLevel = PROGRESS_LEVELS.find((l) => gate.reachable(l) && pctOf(l) < FULL) ?? "1";
  return (
    <div id="rm-panel-hsk" role="tabpanel" aria-labelledby="rm-tab-hsk" data-testid="roadmap-hsk">
      <div className="rm-hero">
        <div className="rm-hero__info">
          <span className="rm-hero__label">{t("rm.nextTitle")}</span>
          <h2 className="rm-hero__title">{t(`rm.hsk.${activeLevel}.title`)}</h2>
        </div>
        <SiteLink href="/hoc/tu-vung" className="hm-play rm-hero__cta" testId="roadmap-next-cta">{t("rm.nextCta")} →</SiteLink>
      </div>
      <ol className="rm-list">
        <li className="rm-stage">
          <div className="rm-stage__head">
            <h3 className="rm-stage__title">{t("rm.hsk.0.title")}</h3>
            <span className="rm-badge">{t("rm.status.open")}</span>
          </div>
          <p className="rm-stage__desc">{t("rm.hsk.0.desc")}</p>
          <div className="rm-steps"><SiteLink href="/hoc/mo-dau" className="rm-step">🌱 {t("rm.step.starter")}</SiteLink></div>
        </li>
        {PROGRESS_LEVELS.map((lvl) => (
          <HskStageCard key={lvl} lvl={lvl} pct={pctOf(lvl)} open={gate.reachable(lvl)} isActive={lvl === activeLevel} lockNeed={gate.need} lockPrev={gate.before(lvl)?.level ?? null} />
        ))}
      </ol>
    </div>
  );
}

/** Lộ trình Giao tiếp thực chiến (5 chặng). */
function CommTrack(): ReactNode {
  const t = useZoneT(CATALOG);
  return (
    <div id="rm-panel-comm" role="tabpanel" aria-labelledby="rm-tab-comm" data-testid="roadmap-comm">
      <div className="rm-hero">
        <div className="rm-hero__info">
          <span className="rm-hero__label">{t("rm.nextTitle")}</span>
          <h2 className="rm-hero__title">{t("rm.comm.1.title")}</h2>
        </div>
        <SiteLink href="/hoc/mo-dau" className="hm-play rm-hero__cta">{t("rm.nextCta")} →</SiteLink>
      </div>
      <ol className="rm-list">
        {COMM_STAGES.map((s, idx) => (
          <li key={s.id} className={idx === 0 ? "rm-stage rm-stage--active" : "rm-stage"} data-testid={`roadmap-comm-${s.id}`}>
            <div className="rm-stage__head">
              <h3 className="rm-stage__title">{t(`rm.comm.${s.id}.title`)}</h3>
              <span className={idx === 0 ? "rm-badge rm-badge--active" : "rm-badge"}>{t(idx === 0 ? "rm.status.active" : "rm.status.open")}</span>
            </div>
            <p className="rm-stage__desc">{t(`rm.comm.${s.id}.desc`)}</p>
            <div className="rm-steps">
              {s.links.map(([href, key]) => <SiteLink key={key} href={href} className="rm-step">{t(key)} →</SiteLink>)}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Trang Lộ trình học. */
export function RoadmapPage(): ReactNode {
  const t = useZoneT(CATALOG);
  const [track, setTrack] = useState<Track>("hsk");
  return (
    <SiteLayout testId="roadmap-ready">
      <div className="hm-hello"><h1 className="hm-h1">{t("rm.title")}</h1><p className="hm-lead">{t("rm.lead")}</p></div>
      <div className="rm-tabs" role="tablist" aria-label={t("rm.title")}>
        <button id="rm-tab-hsk" type="button" role="tab" aria-selected={track === "hsk"} aria-controls="rm-panel-hsk" className="rm-tab" onClick={() => { setTrack("hsk"); }} data-testid="roadmap-tab-hsk">{t("rm.tab.hsk")}</button>
        <button id="rm-tab-comm" type="button" role="tab" aria-selected={track === "comm"} aria-controls="rm-panel-comm" className="rm-tab" onClick={() => { setTrack("comm"); }} data-testid="roadmap-tab-comm">{t("rm.tab.comm")}</button>
      </div>
      <section className="ln-panel">
        {track === "hsk" ? <HskTrack /> : <CommTrack />}
      </section>
    </SiteLayout>
  );
}
