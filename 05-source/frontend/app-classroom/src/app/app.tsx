/**
 * @file 05-source/frontend/app-classroom/src/app/app.tsx
 * @purpose Root component: shell provider (role from route) + error boundary + lazily loaded route chunks
 * @exports App
 * @reuses router, shell-context, error-boundary, routes/* (code-split: the landing never downloads classroom code)
 * @standards CC-12, UX-01, PERFORMANCE §8 (route chunks)
 * @change openspec/changes/add-public-landing
 */
import type { ShellState } from "@classplay/engine-kit";
import type { PreferenceStore } from "@classplay/storage";
import { lazy, Suspense, type ReactNode } from "react";
import { ErrorBoundary } from "./error-boundary";
import { useRoute, type RouteId } from "./router";
import { ShellProvider } from "./shell-context";

const LandingPage = lazy(() => import("../routes/landing/landing-page").then((m) => ({ default: m.LandingPage })));
const ConsolePage = lazy(() => import("../routes/console/console-page").then((m) => ({ default: m.ConsolePage })));
const StagePage = lazy(() => import("../routes/stage/stage-page").then((m) => ({ default: m.StagePage })));

/** Page component of a route. */
function pageOf(route: RouteId): typeof LandingPage {
  if (route === "console") return ConsolePage;
  return route === "stage" ? StagePage : LandingPage;
}

/** Root of the classroom app. `restore` (optional) applies saved preferences after hydration of a prerendered page. */
export function App(props: { readonly prefs: PreferenceStore; readonly initial: ShellState; readonly restore?: () => Promise<ShellState> }): ReactNode {
  const route = useRoute();
  const Page = pageOf(route);
  return (
    <ShellProvider key={route === "stage" ? "stage" : "owner"} role={route} prefs={props.prefs} initial={props.initial} {...(props.restore ? { restore: props.restore } : {})}>
      <ErrorBoundary>
        <Suspense fallback={null}>
          <Page />
        </Suspense>
      </ErrorBoundary>
    </ShellProvider>
  );
}
