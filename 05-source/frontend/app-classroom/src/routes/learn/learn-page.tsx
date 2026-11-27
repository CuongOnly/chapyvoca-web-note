/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/learn-page.tsx
 * @purpose Góc học tập (/hoc, /hoc/<góc>) kiểu "Neo-Lantern Holo-Bento 2026": thanh chọn góc Segmented Pill, trang tổng quan (thẻ Bento mỗi góc có chữ Hán in chìm nghệ thuật + thanh tiến độ + thẻ "Học theo nghề nghiệp"), từng góc (bộ từ / ngữ pháp / mẫu câu / đọc / luyện nói)
 * @exports LearnPage
 * @reuses site/site-layout, site/site-link, learn/{learn-tabs,deck-view,text-views,learn-bits}, shared/zh-store, app/router (usePath), shell-context
 * @standards ADR-0015, MOB, SEO (một h1, liên kết thật)
 * @change openspec/changes/redesign-2026-bento-ui
 */
import type { ZhManifest } from "@classplay/schemas";
import { useMemo, type ReactNode } from "react";
import { usePath } from "../../app/router";
import { useT } from "../../app/shell-context";
import { useLoad, zhPacks } from "../shared/zh-store";
import { Icon } from "../site/site-icons";
import { SiteLayout } from "../site/site-layout";
import { SiteLink } from "../site/site-link";
import { useLearnT } from "./learn-t";
import { cornerProgress, cornerTotal, useCornerProgress, type CornerProgress } from "./corner-progress";
import { ProgressMeter } from "../shared/progress-meter";
import { DeckView } from "./deck-view";
import { LoadState } from "./learn-bits";
import { LEARN_TABS, levelsFor, tabOfPath, type LearnTab } from "./learn-tabs";
import { SpeakingView } from "./speaking-view";
import { StarterView } from "./starter-view";
import { GrammarView, ReadingView, SentencesView } from "./text-views";
import "../home/home.css";
import "./learn.css";

/** Ký tự Hán tự nghệ thuật in chìm theo từng góc học. */
const CORNER_SEALS: Readonly<Record<string, string>> = {
  "mo-dau": "拼",
  "tu-vung": "词",
  "ngu-phap": "法",
  "luong-tu": "量",
  "ly-hop": "合",
  "thuong-mai": "商",
  "mau-cau": "句",
  "doc": "读",
  "luyen-noi": "说",
};


/** Một thẻ góc học cố định (Nghề nghiệp / Luyện dịch). */
function ExtraCorner({ href, seal, icon, name, hint, tone, testId }: { readonly href: string; readonly seal: string; readonly icon: "briefcase" | "chat"; readonly name: string; readonly hint: string; readonly tone: string; readonly testId?: string }): ReactNode {
  const lt = useLearnT();
  return (
    <li>
      <SiteLink href={href} className={`ln-corner ${tone}`} {...(testId ? { testId } : {})}>
        <span className="bento-seal" aria-hidden="true" lang="zh">{seal}</span>
        <span className="ln-corner__icon"><Icon name={icon} size={28} /></span>
        <span className="ln-corner__name">{name}</span>
        <span className="ln-corner__n">{hint}</span>
        <span className="ln-corner__cta">{lt("learnZone.openNow")} →</span>
      </SiteLink>
    </li>
  );
}

/** Trang tổng quan: thẻ mỗi góc có chữ Hán in chìm nghệ thuật, đều chiều cao + gợi ý Lộ trình HSK & Giao tiếp. */
function Overview({ m }: { readonly m: ZhManifest }): ReactNode {
  const t = useT();
  const lt = useLearnT();
  const all = useCornerProgress();
  const progress = useMemo(() => (all ? new Map(LEARN_TABS.map((tab) => [tab.slug, cornerProgress(m, tab, all)])) : null), [m, all]);
  return (
    <>
      <div className="ln-guide">
        <p className="ln-guide__text"><strong>🗺️ {lt("learnZone.guideTitle")}</strong><span>{lt("learnZone.guideDesc")}</span></p>
        <SiteLink href="/lo-trinh" className="hm-play ln-guide__btn" testId="learn-roadmap-cta">{lt("learnZone.roadmapCta")} →</SiteLink>
      </div>
      <ul className="ln-corners">
        {LEARN_TABS.map((tab, i) => {
          const hasBar = progress && tab.view !== "reading" && tab.view !== "speaking" && tab.view !== "starter";
          return (
            <li key={tab.slug}>
              <SiteLink href={`/hoc/${tab.slug}`} className={`ln-corner ln-corner--${String(i % 4)}`}>
                <span className="bento-seal" aria-hidden="true" lang="zh">{CORNER_SEALS[tab.slug] ?? "汉"}</span>
                <span className="ln-corner__icon"><Icon name={tab.view === "speaking" ? "speak" : tab.view === "sentences" ? "chat" : "book"} size={28} /></span>
                <span className="ln-corner__name">{t(tab.key)}</span>
                <span className="ln-corner__n">{tab.view === "starter" ? t("learn.starterHint") : t("learn.items", { n: cornerTotal(m, tab) })}</span>
                {hasBar
                  ? <CornerBar total={cornerTotal(m, tab)} p={progress.get(tab.slug) ?? { learned: 0, memorized: 0 }} />
                  : <span className="ln-corner__cta">{lt("learnZone.openNow")} →</span>}
              </SiteLink>
            </li>
          );
        })}
        <ExtraCorner href="/nghe-nghiep" seal="业" icon="briefcase" name={t("careers.title")} hint={t("careers.cornerHint")} tone="ln-corner--3 ln-corner--career" />
        <ExtraCorner href="/luyen-dich" seal="译" icon="chat" name={t("site.learn.translate")} hint={lt("learnZone.translateHint")} tone="ln-corner--1 ln-corner--translate" testId="corner-translate" />
      </ul>
    </>
  );
}

/** Thanh tiến độ của một góc: "Đã học X/Y · Z %" + đã thuộc (có chữ, không chỉ màu). */
function CornerBar({ total, p }: { readonly total: number; readonly p: CornerProgress }): ReactNode {
  const lt = useLearnT();
  return (
    <span className="ln-corner__progress">
      <ProgressMeter size="sm" done={p.learned} total={total} label={lt("progress.corner", { done: p.learned, total })} sub={lt("progress.memorized", { n: p.memorized })} />
    </span>
  );
}

/** Nội dung một góc. */
function Corner({ tab, m }: { readonly tab: LearnTab; readonly m: ZhManifest }): ReactNode {
  const levels = levelsFor(m, tab);
  switch (tab.view) {
    case "starter": return <StarterView />;
    case "deck": return <DeckView key={tab.deck} deck={tab.deck} levels={levels} />;
    case "grammar": return <GrammarView levels={levels} />;
    case "sentences": return <SentencesView levels={levels} />;
    case "reading": return <ReadingView />;
    case "speaking": return <SpeakingView levels={levels} />;
  }
}

/** Thanh chọn góc. */
function CornerNav(): ReactNode {
  const t = useT();
  const lt = useLearnT();
  return (
    <nav className="ln-nav" aria-label={t("site.nav.learn")}>
      <SiteLink href="/lo-trinh" className="ln-nav__link">🗺️ {lt("learnZone.roadmapTab")}</SiteLink>
      {LEARN_TABS.map((tab) => <SiteLink key={tab.slug} href={`/hoc/${tab.slug}`} className="ln-nav__link">{t(tab.key)}</SiteLink>)}
      <SiteLink href="/nghe-nghiep" className="ln-nav__link">💼 {t("site.nav.careers")}</SiteLink>
    </nav>
  );
}

/** Góc học tập. */
export function LearnPage(): ReactNode {
  const t = useT();
  const tab = tabOfPath(usePath());
  const manifest = useLoad("manifest", () => zhPacks().manifest());
  return (
    <SiteLayout testId="learn-ready">
      <div className="hm-hello"><h1 className="hm-h1">{tab ? t(tab.key) : t("site.nav.learn")}</h1><p className="hm-lead">{t("learn.lead")}</p></div>
      <CornerNav />
      <section className="ln-panel">
        {manifest.state !== "ready" ? <LoadState data={manifest} /> : tab ? <Corner key={tab.slug} tab={tab} m={manifest.value} /> : <Overview m={manifest.value} />}
      </section>
    </SiteLayout>
  );
}
