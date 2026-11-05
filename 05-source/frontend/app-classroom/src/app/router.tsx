/**
 * @file 05-source/frontend/app-classroom/src/app/router.tsx
 * @purpose Tiny History-API router: / (landing), /lop-hoc (+ /app, /console aliases), /stage (no router library, rule 11)
 * @exports RouteId, routeOf, navigate, useRoute
 * @reuses -
 * @standards CC-12, SEC-03, MOB-*
 * @change openspec/changes/host-shell
 */
import { useSyncExternalStore } from "react";

/** Screens of the classroom app. */
export type RouteId = "home" | "console" | "stage";

const ROUTES: ReadonlyMap<string, RouteId> = new Map([
  ["/", "home"], ["/lop-hoc", "console"], ["/app", "console"], ["/console", "console"], ["/stage", "stage"],
]);

/** Exact, case-insensitive match after dropping one trailing slash; anything else → home. */
export function routeOf(pathname: string): RouteId {
  const path = pathname.toLowerCase().replace(/(.)\/$/, "$1");
  return ROUTES.get(path) ?? "home";
}

const NAV_EVENT = "classplay:navigate";

/** Client-side navigation within the app. */
export function navigate(path: "/" | "/lop-hoc" | "/stage"): void {
  if (location.pathname === path) return;
  history.pushState(null, "", path);
  dispatchEvent(new Event(NAV_EVENT));
}

function subscribe(onChange: () => void): () => void {
  addEventListener("popstate", onChange);
  addEventListener(NAV_EVENT, onChange);
  return () => {
    removeEventListener("popstate", onChange);
    removeEventListener(NAV_EVENT, onChange);
  };
}

/** Current route; re-renders on back/forward and navigate(). */
export function useRoute(): RouteId {
  return useSyncExternalStore(subscribe, () => routeOf(location.pathname), () => "home");
}
