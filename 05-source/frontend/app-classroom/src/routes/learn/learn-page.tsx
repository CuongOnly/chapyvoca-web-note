/**
 * @file 05-source/frontend/app-classroom/src/routes/learn/learn-page.tsx
 * @purpose Góc học tập (/hoc, /hoc/<góc>): thanh chọn góc dạng thẻ màu, trang tổng quan (thẻ mỗi góc + số mục từ manifest), từng góc (bộ từ / ngữ pháp / mẫu câu / đọc)
 * @exports LearnPage
 * @reuses site/site-layout, site/site-link, learn/{learn-tabs,deck-view,text-views,learn-bits}, shared/zh-store, app/router (usePath), shell-context
 * @standards ADR-0015, MOB, SEO (một h1, liên kết thật)
 * @change openspec/changes/zh-learning
 */
import type { ZhManifest } from "@classplay/schemas";
import type { ReactNode } from "react";
import { usePath } from "../../app/router";
import { useT } from "../../app/shell-context";
import { useLoad, zhPacks } from "../shared/zh-store";
import { Icon } from "../site/site-icons";
import { SiteLayout } from "../site/site-layout";
import { SiteLink } from "../site/site-link";
import { DeckView } from "./deck-view";
import { LoadState } from "./learn-bits";
import { LEARN_TABS, levelsFor, tabOfPath, type LearnTab } from "./learn-tabs";
import { GrammarView, ReadingView, SentencesView } from "./text-views";
import "../home/home.css";
import "./learn.css";

/** Số mục của một góc. */
function countOf(m: ZhManifest, tab: LearnTab): number {
  const kind = tab.view === "deck" ? "vocab-index" : tab.view;
  return m.packs.filter((p) => p.kind === kind && (tab.view !== "deck" || p.deck === tab.deck)).reduce((n, p) => n + p.count, 0);
}

/** Trang tổng quan: thẻ mỗi góc. */
function Overview({ m }: { readonly m: ZhManifest }): ReactNode {
  const t = useT();
  return (
    <ul className="ln-corners">
      {LEARN_TABS.map((tab, i) => (
        <li key={tab.slug}>
          <SiteLink href={`/hoc/${tab.slug}`} className={`ln-corner ln-corner--${String(i % 4)}`}>
            <Icon name={tab.view === "sentences" ? "chat" : "book"} size={32} />
            <span className="ln-corner__name">{t(tab.key)}</span>
            <span className="ln-corner__n">{t("learn.items", { n: countOf(m, tab) })}</span>
          </SiteLink>
        </li>
      ))}
    </ul>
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
  }
}

/** Thanh chọn góc. */
function CornerNav(): ReactNode {
  const t = useT();
  return (
    <nav className="ln-nav" aria-label={t("site.nav.learn")}>
      {LEARN_TABS.map((tab) => <SiteLink key={tab.slug} href={`/hoc/${tab.slug}`} className="ln-nav__link">{t(tab.key)}</SiteLink>)}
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
