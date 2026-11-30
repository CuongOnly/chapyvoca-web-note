/**
 * @file 05-source/frontend/app-classroom/src/app/pwa.ts
 * @purpose Đăng ký service worker (chỉ bản build) + giữ trạng thái nhỏ cho giao diện (dùng được khi mất mạng, có bản mới). Bản mới (fix-app-update): trang công khai TỰ chuyển sang bản mới — vừa mở trang (≤ 10 s) thì tải lại ngay, đang học thì đợi lúc rời tab; trang lớp học / trình chiếu / điều khiển KHÔNG tự tải lại giữa tiết (giáo viên bấm nút). Hỏi bản mới mỗi giờ + mỗi lần quay lại tab. Bản build đổi + nội dung bài học đổi → xoá gói đệm (fresh-data), KHÔNG đụng tiến độ học
 * @exports PwaState, pwaStore, startPwa, isLessonPath, AUTO_APPLY_MS
 * @reuses vite-plugin-pwa (virtual:pwa-register, workbox-window), app/fresh-data
 * @standards PERFORMANCE §6 (precache có phiên bản), UX-01 (giáo viên chọn lúc cập nhật), SEC-20 (worker-src 'self')
 * @change openspec/changes/pwa-offline, openspec/changes/fix-app-update
 */
import { registerSW } from "virtual:pwa-register";
import { freshenForBuild } from "./fresh-data";

/** Trạng thái PWA cho giao diện. */
export interface PwaState { readonly offlineReady: boolean; readonly needRefresh: boolean }

/** Mới mở trang trong khoảng này mà có bản mới → tải lại ngay (người dùng chưa kịp làm gì). */
export const AUTO_APPLY_MS = 10_000;
const CHECK_EVERY_MS = 60 * 60 * 1000;
const CHECK_GAP_MS = 5 * 60 * 1000; // quay lại tab: hỏi bản mới tối đa 5 phút/lần
const LESSON = /^\/(lop-hoc|app|console|stage|remote|dieu-khien)(\/|$)/u;

const listeners = new Set<() => void>();
const startedAt = Date.now();
let state: PwaState = { offlineReady: false, needRefresh: false };
let apply: ((reload?: boolean) => Promise<void>) | null = null;
let applying = false;
let armed = false; // đã gắn chờ rời tab để áp bản mới (gắn MỘT lần)

const set = (patch: Partial<PwaState>): void => { state = { ...state, ...patch }; for (const l of listeners) l(); };

/** Đường dẫn đang dạy trên lớp (không tự tải lại giữa tiết). */
export function isLessonPath(path: string): boolean {
  return LESSON.test(path);
}

/** Kho trạng thái cho useSyncExternalStore. */
export const pwaStore = {
  subscribe: (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; },
  getSnapshot: (): PwaState => state,
  /** Áp dụng bản mới (tải lại trang) — giáo viên bấm, hoặc tự áp trên trang công khai. */
  update(): void { if (!applying) { applying = true; void apply?.(true); } },
};

/** Có bản mới: trang công khai → vừa mở thì áp ngay, không thì áp khi rời tab; trang lớp học → chỉ hiện nút. */
function onNewVersion(): void {
  set({ needRefresh: true });
  if (isLessonPath(location.pathname)) return;
  if (Date.now() - startedAt <= AUTO_APPLY_MS) { pwaStore.update(); return; }
  if (armed) return;
  armed = true;
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && !isLessonPath(location.pathname)) pwaStore.update(); });
}

/** Hỏi máy chủ có bản mới không: mỗi giờ + mỗi lần quay lại tab. */
function watchForUpdates(reg: ServiceWorkerRegistration): void {
  let last = Date.now();
  const check = (): void => { last = Date.now(); void reg.update().catch(() => undefined); };
  setInterval(check, CHECK_EVERY_MS);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && Date.now() - last >= CHECK_GAP_MS) check(); });
}

/** Đăng ký service worker một lần (gọi sau khi app đã hiển thị). */
export function startPwa(): void {
  void freshenForBuild(); // bản build mới chạy lần đầu → nội dung bài học đổi thì xoá gói đệm cũ
  if (apply || !("serviceWorker" in navigator)) return;
  apply = registerSW({
    immediate: true,
    onOfflineReady() { set({ offlineReady: true }); },
    onNeedRefresh: onNewVersion,
    onRegisteredSW(_url, reg) { if (reg) watchForUpdates(reg); },
  });
  // Lần sau mở lại (SW đã điều khiển trang) thì đã sẵn sàng offline từ đầu.
  if (navigator.serviceWorker.controller) set({ offlineReady: true });
}
