/**
 * @file 05-source/frontend/app-classroom/src/app/router.tsx
 * @purpose Tiny History-API router: / (trang chủ), các trang học + trò chơi, /so-do-trang; navigate() cho mọi đường dẫn nội bộ. Lớp học đã đóng (retire-classroom, chủ dự án 2026-11-30): /lop-hoc, /remote, /dieu-khien, /app, /console, /stage → /tro-choi
 * @exports RouteId, GAMES_PATH, RETIRED_PATHS, routeOf, isRetired, navigate, useRoute, usePath, setServerPath
 * @reuses -
 * @standards CC-12, MOB-*, rule 11 (no router library), ADR-0014
 * @change openspec/changes/single-page-classroom, openspec/changes/retire-classroom
 */
import { useSyncExternalStore } from "react";

/** Screens of the web app. */
export type RouteId = "home" | "sitemap" | "learn" | "roadmap" | "review" | "schedule" | "arcade" | "account" | "league" | "careers" | "support" | "translate" | "checkout" | "gift" | "privacy" | "terms";

/** Trang trò chơi — nơi các đường dẫn lớp học cũ chuyển tới. */
export const GAMES_PATH = "/tro-choi";
/** Đường dẫn của lớp học đã đóng (giữ để liên kết / dấu trang cũ không lạc về trang chủ). */
export const RETIRED_PATHS: ReadonlySet<string> = new Set(["/lop-hoc", "/remote", "/dieu-khien", "/app", "/console", "/stage"]);

const ROUTES: ReadonlyMap<string, RouteId> = new Map([
  ["/", "home"], ["/so-do-trang", "sitemap"], ["/hoc", "learn"], ["/lo-trinh", "roadmap"], ["/on-tap", "review"], ["/lich-hoc", "schedule"], ["/tro-choi", "arcade"], ["/ca-nhan", "account"], ["/thi-dua", "league"], ["/nghe-nghiep", "careers"], ["/hoi-dap", "support"], ["/luyen-dich", "translate"], ["/mua-goi", "checkout"], ["/tang-co", "gift"],
  ["/chinh-sach-bao-mat", "privacy"], ["/dieu-khoan", "terms"], ["/dieu-khoan-su-dung", "terms"],
]);

const normalise = (pathname: string): string => pathname.toLowerCase().replace(/(.)\/$/, "$1");

/** Exact, case-insensitive match after dropping one trailing slash; lớp học cũ → trò chơi; anything else → home. */
export function routeOf(pathname: string): RouteId {
  const p = normalise(pathname);
  if (RETIRED_PATHS.has(p)) return "arcade";
  return ROUTES.get(p) ?? (p.startsWith("/hoc/") ? "learn" : p.startsWith("/nghe-nghiep/") ? "careers" : "home");
}

/** Đường dẫn của lớp học đã đóng → thay địa chỉ bằng trang trò chơi. */
export function isRetired(pathname: string): boolean {
  return RETIRED_PATHS.has(normalise(pathname));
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
