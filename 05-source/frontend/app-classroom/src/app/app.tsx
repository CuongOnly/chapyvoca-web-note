/**
 * @file 05-source/frontend/app-classroom/src/app/app.tsx
 * @purpose Root component: shell provider + error boundary + lazily loaded route chunks (landing, classroom); old paths → /lop-hoc
 * @exports App
 * @reuses router, shell-context, error-boundary, routes/* (code-split: the landing never downloads classroom code)
 * @standards CC-12, UX-01, PERFORMANCE §8 (route chunks), ADR-0014
 * @change openspec/changes/single-page-classroom
 */
import type { ShellState } from "@classplay/engine-kit";
import type { PreferenceStore } from "@classplay/storage";
import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { ErrorBoundary } from "./error-boundary";
import { CLASSROOM_PATH, isAlias, useRoute } from "./router";
import { ShellProvider } from "./shell-context";
import { MaintenanceBanner, SiteSettingsProvider } from "./site-settings-context";
import { I18N_DEFAULTS, SITE_DEFAULTS, type CachedI18n, type CachedSettings } from "./site-settings";

const LandingPage = lazy(() => import("../routes/landing/landing-page").then((m) => ({ default: m.LandingPage })));
const ClassroomPage = lazy(() => import("../routes/classroom/classroom-page").then((m) => ({ default: m.ClassroomPage })));
const RemotePage = lazy(() => import("../routes/remote/remote-page").then((m) => ({ default: m.RemotePage })));

/** Root of the web app. `restore` (optional) applies saved preferences after hydration of a prerendered page. */
export function App(props: { readonly prefs: PreferenceStore; readonly initial: ShellState; readonly restore?: () => Promise<ShellState>; readonly site?: CachedSettings; readonly i18n?: CachedI18n }): ReactNode {
  const route = useRoute();
  useEffect(() => {
    if (isAlias(location.pathname)) history.replaceState(null, "", CLASSROOM_PATH); // /console, /stage, /app → /lop-hoc
  }, [route]);
  const Page = route === "classroom" ? ClassroomPage : route === "remote" ? RemotePage : LandingPage;
  return (
    <SiteSettingsProvider prefs={props.prefs} initial={props.site ?? SITE_DEFAULTS} i18n={props.i18n ?? I18N_DEFAULTS}>
      <ShellProvider prefs={props.prefs} initial={props.initial} {...(props.restore ? { restore: props.restore } : {})}>
      <MaintenanceBanner />
      <ErrorBoundary>
        <Suspense fallback={null}>
          <Page />
        </Suspense>
      </ErrorBoundary>
      </ShellProvider>
    </SiteSettingsProvider>
  );
}
