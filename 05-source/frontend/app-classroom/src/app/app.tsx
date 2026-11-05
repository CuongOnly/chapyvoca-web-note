/**
 * @file 05-source/frontend/app-classroom/src/app/app.tsx
 * @purpose Root component: shell provider (role from route) + error boundary + route switch
 * @exports App
 * @reuses router, shell-context, error-boundary, routes/*
 * @standards CC-12, UX-01
 * @change openspec/changes/host-shell
 */
import type { ShellState } from "@classplay/engine-kit";
import type { PreferenceStore } from "@classplay/storage";
import type { ReactNode } from "react";
import { ConsolePage } from "../routes/console/console-page";
import { HomePage } from "../routes/home/home-page";
import { StagePage } from "../routes/stage/stage-page";
import { ErrorBoundary } from "./error-boundary";
import { useRoute, type RouteId } from "./router";
import { ShellProvider } from "./shell-context";

/** Page component of a route. */
function pageOf(route: RouteId): () => ReactNode {
  if (route === "console") return ConsolePage;
  return route === "stage" ? StagePage : HomePage;
}

/** Root of the classroom app. */
export function App(props: { readonly prefs: PreferenceStore; readonly initial: ShellState }): ReactNode {
  const route = useRoute();
  const Page = pageOf(route);
  return (
    <ShellProvider key={route === "stage" ? "stage" : "owner"} role={route} prefs={props.prefs} initial={props.initial}>
      <ErrorBoundary>
        <Page />
      </ErrorBoundary>
    </ShellProvider>
  );
}
