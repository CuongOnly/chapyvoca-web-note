/**
 * @file 05-source/frontend/app-classroom/src/app/pwa.ts
 * @purpose Đăng ký service worker (chỉ bản build) và giữ trạng thái nhỏ cho giao diện: đã dùng được khi mất mạng, có bản mới đang chờ; KHÔNG tự tải lại trang giữa tiết
 * @exports PwaState, pwaStore, startPwa
 * @reuses vite-plugin-pwa (virtual:pwa-register, workbox-window)
 * @standards PERFORMANCE §6 (precache có phiên bản), UX-01 (giáo viên chọn lúc cập nhật), SEC-20 (worker-src 'self')
 * @change openspec/changes/pwa-offline
 */
import { registerSW } from "virtual:pwa-register";

/** Trạng thái PWA cho giao diện. */
export interface PwaState { readonly offlineReady: boolean; readonly needRefresh: boolean }

const listeners = new Set<() => void>();
let state: PwaState = { offlineReady: false, needRefresh: false };
let apply: ((reload?: boolean) => Promise<void>) | null = null;

const set = (patch: Partial<PwaState>): void => { state = { ...state, ...patch }; for (const l of listeners) l(); };

/** Kho trạng thái cho useSyncExternalStore. */
export const pwaStore = {
  subscribe: (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; },
  getSnapshot: (): PwaState => state,
  /** Áp dụng bản mới (tải lại trang) — chỉ khi giáo viên bấm. */
  update(): void { void apply?.(true); },
};

/** Đăng ký service worker một lần (gọi sau khi app đã hiển thị). */
export function startPwa(): void {
  if (apply || !("serviceWorker" in navigator)) return;
  apply = registerSW({
    immediate: true,
    onOfflineReady() { set({ offlineReady: true }); },
    onNeedRefresh() { set({ needRefresh: true }); },
  });
  // Lần sau mở lại (SW đã điều khiển trang) thì đã sẵn sàng offline từ đầu.
  if (navigator.serviceWorker.controller) set({ offlineReady: true });
}
