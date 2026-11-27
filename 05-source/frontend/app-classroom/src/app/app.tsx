/**
 * @file 05-source/frontend/app-classroom/src/app/app.tsx
 * @purpose Root component: shell provider + error boundary + lazily loaded route chunks (trang chủ, lớp học, remote, sơ đồ trang); old paths → /lop-hoc
 * @exports App
 * @reuses router, shell-context, error-boundary, routes/* (code-split: the landing never downloads classroom code)
 * @standards CC-12, UX-01, PERFORMANCE §8 (route chunks), ADR-0014
 * @change openspec/changes/single-page-classroom
 */
import type { ShellState } from "@classplay/engine-kit";
import type { PreferenceStore } from "@classplay/storage";
import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { ErrorBoundary } from "./error-boundary";
import { CLASSROOM_PATH, isAlias, useRoute, type RouteId } from "./router";
import { ShellProvider } from "./shell-context";
import { MaintenanceBanner, SiteSettingsProvider } from "./site-settings-context";
import { GATED_ROUTES, LearnGate } from "./learn-gate";
import { RatingSlot } from "./rating-ask";
import { I18N_DEFAULTS, SITE_DEFAULTS, type CachedI18n, type CachedSettings } from "./site-settings";

const HomePage = lazy(() => import("../routes/home/home-page").then((m) => ({ default: m.HomePage })));
const SitemapPage = lazy(() => import("../routes/sitemap/sitemap-page").then((m) => ({ default: m.SitemapPage })));
const LearnPage = lazy(() => import("../routes/learn/learn-page").then((m) => ({ default: m.LearnPage })));
const RoadmapPage = lazy(() => import("../routes/roadmap/roadmap-page").then((m) => ({ default: m.RoadmapPage })));
const ReviewPage = lazy(() => import("../routes/review/review-page").then((m) => ({ default: m.ReviewPage })));
const ArcadePage = lazy(() => import("../routes/arcade/arcade-page").then((m) => ({ default: m.ArcadePage })));
const SupportPage = lazy(() => import("../routes/support/support-page").then((m) => ({ default: m.SupportPage })));
const CareersPage = lazy(() => import("../routes/careers/careers-page").then((m) => ({ default: m.CareersPage })));
const LeaguePage = lazy(() => import("../routes/league/league-page").then((m) => ({ default: m.LeaguePage })));
const AccountPage = lazy(() => import("../routes/account/account-page").then((m) => ({ default: m.AccountPage })));
const TranslatePage = lazy(() => import("../routes/practice/translate-page").then((m) => ({ default: m.TranslatePage })));
const SchedulePage = lazy(() => import("../routes/schedule/schedule-page").then((m) => ({ default: m.SchedulePage })));
const ClassroomPage = lazy(() => import("../routes/classroom/classroom-page").then((m) => ({ default: m.ClassroomPage })));
const CheckoutPage = lazy(() => import("../routes/checkout/checkout-page").then((m) => ({ default: m.CheckoutPage })));
const GiftPage = lazy(() => import("../routes/checkout/gift-page").then((m) => ({ default: m.GiftPage })));
const RemotePage = lazy(() => import("../routes/remote/remote-page").then((m) => ({ default: m.RemotePage })));

/** Trang theo route (mỗi trang một chunk nạp lười). */
const PAGES: ReadonlyMap<RouteId, typeof HomePage> = new Map([["home", HomePage], ["classroom", ClassroomPage], ["remote", RemotePage], ["sitemap", SitemapPage], ["learn", LearnPage], ["roadmap", RoadmapPage], ["review", ReviewPage], ["schedule", SchedulePage], ["arcade", ArcadePage], ["account", AccountPage], ["league", LeaguePage], ["careers", CareersPage], ["support", SupportPage], ["translate", TranslatePage], ["checkout", CheckoutPage], ["gift", GiftPage]]);

/** Root of the web app. `restore` (optional) applies saved preferences after hydration of a prerendered page. */
export function App(props: { readonly prefs: PreferenceStore; readonly initial: ShellState; readonly restore?: () => Promise<ShellState>; readonly site?: CachedSettings; readonly i18n?: CachedI18n }): ReactNode {
  const route = useRoute();
  useEffect(() => {
    if (isAlias(location.pathname)) history.replaceState(null, "", CLASSROOM_PATH); // /console, /stage, /app → /lop-hoc
  }, [route]);
  const Page = PAGES.get(route) ?? HomePage;
  return (
    <SiteSettingsProvider prefs={props.prefs} initial={props.site ?? SITE_DEFAULTS} i18n={props.i18n ?? I18N_DEFAULTS}>
      <ShellProvider prefs={props.prefs} initial={props.initial} {...(props.restore ? { restore: props.restore } : {})}>
      <MaintenanceBanner />
      <RatingSlot />
      <ErrorBoundary>
        <Suspense fallback={null}>
          {GATED_ROUTES.has(route) ? <LearnGate><Page /></LearnGate> : <Page />}
        </Suspense>
      </ErrorBoundary>
      </ShellProvider>
    </SiteSettingsProvider>
  );
}
