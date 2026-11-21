/**
 * @file 05-source/frontend/app-classroom/src/routes/home/home-page.tsx
 * @purpose Trang chủ ChapyVoca kiểu "Neo-Lantern Holo-Bento 2026" (ADR-0015): lời chào (h1 duy nhất), Trạm chỉ huy mục tiêu ngày & Thẻ lật 3D tức thì (DailyCommandDeck), cột trái = Bản đồ học tập + Đấu trường trò chơi, cột phải = Bảng học tương tác; dải cho giáo viên (3 bước → /lop-hoc); prerender được
 * @exports HomePage
 * @reuses site/site-layout, home/{daily-deck,learning-map,game-arena,study-board}, landing/landing-sections (Steps), shell-context
 * @standards SEO (một h1, liên kết thật), MOB-01..12, rule 8, ADR-0014/0015
 * @change openspec/changes/redesign-2026-bento-ui
 */
import type { ReactNode } from "react";
import { useLearnerTotals } from "../../app/learner";
import { useT } from "../../app/shell-context";
import { Steps } from "../landing/landing-sections";
import { SiteLayout } from "../site/site-layout";
import { DailyCommandDeck } from "./daily-deck";
import { GameArena } from "./game-arena";
import { HomeAbout } from "./home-about";
import { LearningMap } from "./learning-map";
import { StudyBoard } from "./study-board";
import "./home.css";

/** Lời chào đầu trang. */
function Hello(): ReactNode {
  const t = useT();
  return (
    <div className="hm-hello">
      <h1 className="hm-h1">{t("home.hello.title")}</h1>
      <p className="hm-lead">{t("home.hello.lead")}</p>
    </div>
  );
}

/** Dải cho giáo viên: 3 bước + nút vào lớp học. */
function TeacherBand(): ReactNode {
  const t = useT();
  return (
    <section className="hm-teach bento-spotlight" aria-labelledby="hm-teach-h">
      <div className="hm-teach__head">
        <h2 id="hm-teach-h" className="hm-title">{t("home.teach.title")}</h2>
        <p className="hm-lead">{t("home.teach.lead")}</p>
        <a className="hm-play hm-play--big hm-play--shimmer" href="/lop-hoc" data-testid="cta-start">{t("landing.hero.cta")}</a>
      </div>
      <Steps />
    </section>
  );
}

/** Trang chủ. */
export function HomePage(): ReactNode {
  const totals = useLearnerTotals();
  return (
    <SiteLayout testId="landing-ready">
      <Hello />
      <DailyCommandDeck xp={totals?.xp ?? 0} streak={totals?.streak ?? 0} />
      <div className="hm-grid">
        <LearningMap xp={totals?.xp ?? 0} />
        <StudyBoard />
        <GameArena />
      </div>
      <TeacherBand />
      <HomeAbout />
    </SiteLayout>
  );
}
