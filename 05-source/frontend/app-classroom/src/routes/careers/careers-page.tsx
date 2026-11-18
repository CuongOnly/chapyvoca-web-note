/**
 * @file 05-source/frontend/app-classroom/src/routes/careers/careers-page.tsx
 * @purpose "Học theo nghề nghiệp" (/nghe-nghiep): lưới thẻ nghề (biểu tượng, tên Việt + Trung, cấp gợi ý, số bài; nghề chưa có bài ghi "Đang soạn") → trang một nghề (danh sách bài) → bài học (career-lesson); đường dẫn /nghe-nghiep/<nghề>/<bài>
 * @exports CareersPage
 * @reuses shared/zh-store (useLoad), careers/careers-source (máy chủ trước, gói tĩnh dự phòng), learn/learn-bits (LoadState), careers/career-lesson, site/{site-layout,site-link}, app/router (usePath), shell-context
 * @standards UX (một hành động chính mỗi thẻ), WCAG (danh sách, tiêu đề, lang="zh"), MOB (thẻ ≥ 56 px, 2 cột điện thoại), ADR-0015
 * @change openspec/changes/add-careers
 */
import type { CareerIndex, CareerSummary } from "@classplay/schemas";
import type { ReactNode } from "react";
import { usePath } from "../../app/router";
import { useT } from "../../app/shell-context";
import { LoadState } from "../learn/learn-bits";
import { useLoad } from "../shared/zh-store";
import { loadCareerIndex } from "./careers-source";
import { SiteLayout } from "../site/site-layout";
import { SiteLink } from "../site/site-link";
import { CareerLessonView } from "./career-lesson";
import "../home/home.css";
import "../learn/learn.css";
import "./careers.css";

/** Base path. */
export const CAREERS_PATH = "/nghe-nghiep";

/** Đường dẫn → [mã nghề, mã bài] (rỗng = danh sách). */
function partsOf(path: string): readonly [string, string] {
  const rest = path.startsWith(`${CAREERS_PATH}/`) ? path.slice(CAREERS_PATH.length + 1).split("/") : [];
  return [rest.at(0) ?? "", rest.at(1) ?? ""];
}

/** Một thẻ nghề. */
function CareerCard({ c }: { readonly c: CareerSummary }): ReactNode {
  const t = useT();
  const ready = c.lessons.length > 0;
  return (
    <li>
      <SiteLink href={`${CAREERS_PATH}/${c.id}`} className={`cr-card cr-card--${c.color}`} label={c.title}>
        <span className="cr-card__icon" aria-hidden="true">{c.icon}</span>
        <span className="cr-card__name">{c.title}</span>
        <span className="cr-card__zh" lang="zh">{c.titleZh}</span>
        <span className="cr-card__sum">{c.summary}</span>
        <span className="cr-card__meta">
          <span className="ac-tag">HSK {c.level}+</span>
          <span className={ready ? "ac-tag" : "ac-tag cr-soon"}>{ready ? t("careers.lessons", { n: c.lessons.length }) : t("careers.soon")}</span>
        </span>
      </SiteLink>
    </li>
  );
}

/** Danh sách nghề. */
function CareerList({ index }: { readonly index: CareerIndex }): ReactNode {
  return <ul className="cr-grid" data-testid="career-list">{index.items.map((c) => <CareerCard key={c.id} c={c} />)}</ul>;
}

/** Trang một nghề: các bài. */
function CareerDetail({ c }: { readonly c: CareerSummary }): ReactNode {
  const t = useT();
  return (
    <section className={`ln-panel cr-detail cr-detail--${c.color}`} data-testid="career-detail">
      <div className="cr-head">
        <span className="cr-card__icon" aria-hidden="true">{c.icon}</span>
        <div><h2 className="hm-title">{c.title}</h2><p className="cr-card__zh" lang="zh">{c.titleZh}</p><p>{c.summary}</p></div>
      </div>
      {c.lessons.length === 0 ? <p className="ln-msg">{t("careers.soonLong")}</p> : (
        <ol className="cr-lessons">
          {c.lessons.map((l, i) => (
            <li key={l.id}>
              <SiteLink href={`${CAREERS_PATH}/${c.id}/${l.id}`} className="cr-lesson" label={l.title}>
                <span className="cr-lesson__n">{i + 1}</span>
                <span className="cr-lesson__text"><strong>{l.title}</strong> <span lang="zh">{l.titleZh}</span><span className="hm-note">{l.summary}</span></span>
                <span className="cr-lesson__go" aria-hidden="true">→</span>
              </SiteLink>
            </li>
          ))}
        </ol>
      )}
      <SiteLink href={CAREERS_PATH} className="cp-button">← {t("careers.all")}</SiteLink>
    </section>
  );
}

/** Nội dung theo đường dẫn. */
function Body({ index }: { readonly index: CareerIndex }): ReactNode {
  const t = useT();
  const [careerId, lessonId] = partsOf(usePath());
  if (!careerId) return <CareerList index={index} />;
  const c = index.items.find((x) => x.id === careerId);
  if (!c) return <p className="ln-msg" role="alert">{t("careers.notFound")}</p>;
  const lesson = c.lessons.find((l) => l.id === lessonId);
  return lesson ? <CareerLessonView career={c} meta={lesson} /> : <CareerDetail c={c} />;
}

/** Trang Học theo nghề nghiệp. */
export function CareersPage(): ReactNode {
  const t = useT();
  const index = useLoad("careers", () => loadCareerIndex());
  return (
    <SiteLayout testId="careers-ready">
      <div className="hm-hello"><h1 className="hm-h1">{t("careers.title")}</h1><p className="hm-lead">{t("careers.lead")}</p></div>
      {index.state === "ready" ? <Body index={index.value} /> : <LoadState data={index} />}
    </SiteLayout>
  );
}
