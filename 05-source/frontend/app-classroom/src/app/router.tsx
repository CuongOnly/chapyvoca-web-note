/**
 * @file 05-source/frontend/app-classroom/src/app/router.tsx
 * @purpose Tiny History-API router: / (trang chủ), /lop-hoc (lớp học một trang), /remote, /so-do-trang; /app, /console, /stage are old aliases; navigate() cho mọi đường dẫn nội bộ
 * @exports RouteId, CLASSROOM_PATH, routeOf, isAlias, navigate, useRoute, usePath, setServerPath
 * @reuses -
 * @standards CC-12, MOB-*, rule 11 (no router library), ADR-0014
 * @change openspec/changes/single-page-classroom
 */
import { useSyncExternalStore } from "react";

/** Screens of the web app. */
export type RouteId = "home" | "classroom" | "remote" | "sitemap" | "learn" | "roadmap" | "review" | "schedule" | "arcade" | "account" | "league" | "careers" | "support" | "translate" | "checkout" | "gift";

/** Canonical path of the classroom app. */
export const CLASSROOM_PATH = "/lop-hoc";

const ROUTES: ReadonlyMap<string, RouteId> = new Map([
  ["/", "home"], [CLASSROOM_PATH, "classroom"], ["/remote", "remote"], ["/dieu-khien", "remote"], ["/so-do-trang", "sitemap"], ["/hoc", "learn"], ["/lo-trinh", "roadmap"], ["/on-tap", "review"], ["/lich-hoc", "schedule"], ["/tro-choi", "arcade"], ["/ca-nhan", "account"], ["/thi-dua", "league"], ["/nghe-nghiep", "careers"], ["/hoi-dap", "support"], ["/luyen-dich", "translate"], ["/mua-goi", "checkout"], ["/tang-co", "gift"], ["/app", "classroom"], ["/console", "classroom"], ["/stage", "classroom"],
]);

const normalise = (pathname: string): string => pathname.toLowerCase().replace(/(.)\/$/, "$1");

/** Exact, case-insensitive match after dropping one trailing slash; anything else → home. */
export function routeOf(pathname: string): RouteId {
  const p = normalise(pathname);
  return ROUTES.get(p) ?? (p.startsWith("/hoc/") ? "learn" : p.startsWith("/nghe-nghiep/") ? "careers" : "home");
}

/** True when the path is an old or alternate spelling that should be replaced by the canonical one. */
export function isAlias(pathname: string): boolean {
  return routeOf(pathname) === "classroom" && normalise(pathname) !== CLASSROOM_PATH;
}

const NAV_EVENT = "classplay:navigate";

/** Chuyển trang trong app (chỉ đường dẫn nội bộ bắt đầu bằng "/"); lên đầu trang như trang mới. */
export function navigate(path: string): void {
  if (!path.startsWith("/") || path.startsWith("//")) return;
  if (location.pathname + location.search === path) return;
  history.pushState(null, "", path);
  dispatchEvent(new Event(NAV_EVENT));
  scrollTo({ top: 0 });
}

function subscribe(onChange: () => void): () => void {
  addEventListener("popstate", onChange);
  addEventListener(NAV_EVENT, onChange);
  return () => {
    removeEventListener("popstate", onChange);
    removeEventListener(NAV_EVENT, onChange);
  };
}

let serverPath = "/";

/** Đường dẫn khi dựng sẵn HTML lúc build (không có `location`) — prerender đặt trước khi render từng trang. */
export function setServerPath(path: string): void {
  serverPath = normalise(path);
}

/** Đường dẫn hiện tại (chữ thường, bỏ "/" cuối); vẽ lại khi đổi trang. */
export function usePath(): string {
  return useSyncExternalStore(subscribe, () => normalise(location.pathname), () => serverPath);
}

/** Current route; re-renders on back/forward and navigate(). */
export function useRoute(): RouteId {
  return useSyncExternalStore(subscribe, () => routeOf(location.pathname), () => routeOf(serverPath));
}
