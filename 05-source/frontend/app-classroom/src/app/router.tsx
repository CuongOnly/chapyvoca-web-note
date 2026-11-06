/**
 * @file 05-source/frontend/app-classroom/src/app/router.tsx
 * @purpose Tiny History-API router: / (landing) and /lop-hoc (single-page classroom); /app, /console, /stage are old aliases
 * @exports RouteId, CLASSROOM_PATH, routeOf, isAlias, navigate, useRoute
 * @reuses -
 * @standards CC-12, MOB-*, rule 11 (no router library), ADR-0014
 * @change openspec/changes/single-page-classroom
 */
import { useSyncExternalStore } from "react";

/** Screens of the web app. */
export type RouteId = "home" | "classroom" | "remote";

/** Canonical path of the classroom app. */
export const CLASSROOM_PATH = "/lop-hoc";

const ROUTES: ReadonlyMap<string, RouteId> = new Map([
  ["/", "home"], [CLASSROOM_PATH, "classroom"], ["/remote", "remote"], ["/dieu-khien", "remote"], ["/app", "classroom"], ["/console", "classroom"], ["/stage", "classroom"],
]);

const normalise = (pathname: string): string => pathname.toLowerCase().replace(/(.)\/$/, "$1");

/** Exact, case-insensitive match after dropping one trailing slash; anything else → home. */
export function routeOf(pathname: string): RouteId {
  return ROUTES.get(normalise(pathname)) ?? "home";
}

/** True when the path is an old or alternate spelling that should be replaced by the canonical one. */
export function isAlias(pathname: string): boolean {
  return routeOf(pathname) === "classroom" && normalise(pathname) !== CLASSROOM_PATH;
}

const NAV_EVENT = "classplay:navigate";

/** Client-side navigation within the app. */
export function navigate(path: "/" | typeof CLASSROOM_PATH): void {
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
