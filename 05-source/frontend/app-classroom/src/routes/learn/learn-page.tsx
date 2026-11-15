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
import { cornerProgress, useCornerProgress, type CornerProgress } from "./corner-progress";
import { DeckView } from "./deck-view";
import { LoadState } from "./learn-bits";
import { LEARN_TABS, levelsFor, packKindOf, tabOfPath, type LearnTab } from "./learn-tabs";
import { SpeakingView } from "./speaking-view";
import { GrammarView, ReadingView, SentencesView } from "./text-views";
import "../home/home.css";
import "./learn.css";

/** Ký tự Hán tự nghệ thuật in chìm theo từng góc học. */
const CORNER_SEALS: Readonly<Record<string, string>> = {
  "tu-vung": "词",
  "ngu-phap": "法",
  "luong-tu": "量",
  "ly-hop": "合",
  "thuong-mai": "商",
  "mau-cau": "句",
  "doc": "读",
  "luyen-noi": "说",
};

/** Số mục của một góc. */
function countOf(m: ZhManifest, tab: LearnTab): number {
  const kind = packKindOf(tab);
  return m.packs.filter((p) => p.kind === kind && (tab.view !== "deck" || p.deck === tab.deck)).reduce((n, p) => n + p.count, 0);
}

/** Trang tổng quan: thẻ mỗi góc có chữ Hán in chìm nghệ thuật. */
function Overview({ m }: { readonly m: ZhManifest }): ReactNode {
  const t = useT();
  const lt = useLearnT();
  const all = useCornerProgress();
  const progress = useMemo(() => (all ? new Map(LEARN_TABS.map((tab) => [tab.slug, cornerProgress(m, tab, all)])) : null), [m, all]);
  return (
    <ul className="ln-corners">
      {LEARN_TABS.map((tab, i) => (
        <li key={tab.slug}>
          <SiteLink href={`/hoc/${tab.slug}`} className={`ln-corner ln-corner--${String(i % 4)}`}>
            <span className="bento-seal" aria-hidden="true" lang="zh">{CORNER_SEALS[tab.slug] ?? "汉"}</span>
            <span className="ln-corner__icon"><Icon name={tab.view === "speaking" ? "speak" : tab.view === "sentences" ? "chat" : "book"} size={28} /></span>
            <span className="ln-corner__name">{t(tab.key)}</span>
            <span className="ln-corner__n">{t("learn.items", { n: countOf(m, tab) })}</span>
            {progress && tab.view !== "reading" && tab.view !== "speaking" && <CornerBar total={countOf(m, tab)} p={progress.get(tab.slug) ?? { learned: 0, memorized: 0 }} />}
          </SiteLink>
        </li>
      ))}
      <li>
        <SiteLink href="/nghe-nghiep" className="ln-corner ln-corner--3 ln-corner--career">
          <span className="bento-seal" aria-hidden="true" lang="zh">业</span>
          <span className="ln-corner__icon"><Icon name="briefcase" size={28} /></span>
          <span className="ln-corner__name">{t("careers.title")}</span>
          <span className="ln-corner__n">{t("careers.cornerHint")}</span>
        </SiteLink>
      </li>
      <li>
        <SiteLink href="/luyen-dich" className="ln-corner ln-corner--1 ln-corner--translate" testId="corner-translate">
          <span className="bento-seal" aria-hidden="true" lang="zh">译</span>
          <span className="ln-corner__icon"><Icon name="chat" size={28} /></span>
          <span className="ln-corner__name">{t("site.learn.translate")}</span>
          <span className="ln-corner__n">{lt("learnZone.translateHint")}</span>
        </SiteLink>
      </li>
    </ul>
  );
}

/** Thanh tiến độ của một góc (đã thuộc / đã học / tổng — có chữ, không chỉ màu). */
function CornerBar({ total, p }: { readonly total: number; readonly p: CornerProgress }): ReactNode {
  const t = useT();
  return (
    <span className="ln-corner__progress">
      <progress className="ln-corner__bar" value={p.learned} max={Math.max(1, total)} aria-hidden="true" />
      <span className="ln-corner__stat">{t("learn.progress", { learned: p.learned, memorized: p.memorized })}</span>
    </span>
  );
}

/** Nội dung một góc. */
function Corner({ tab, m }: { readonly tab: LearnTab; readonly m: ZhManifest }): ReactNode {
  const levels = levelsFor(m, tab);
  switch (tab.view) {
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
  return (
    <nav className="ln-nav" aria-label={t("site.nav.learn")}>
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
