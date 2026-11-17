/**
 * @file 05-source/frontend/app-classroom/src/routes/site/use-delight.ts
 * @purpose Mồi hiệu ứng trang công khai (nằm trong khung chính nên chỉ vài dòng): đợi trang rảnh (requestIdleCallback, dự phòng hẹn giờ) rồi mới tải chunk zone-delight; trình duyệt tự động hoá (test) không tải để không che nút khi bấm thử; rời trang → dừng
 * @exports useDelight
 * @reuses features/delight/delight-run (nạp lười)
 * @standards PERFORMANCE §3, §8 (khung chính ≤ 250 KB: phần nặng ở chunk riêng, nạp sau)
 * @change openspec/changes/add-delight-effects
 */
import { useEffect } from "react";

const IDLE_TIMEOUT_MS = 2500;

/** Bật hiệu ứng sau khi trang rảnh. */
export function useDelight(locale: "vi" | "en"): void {
  useEffect(() => {
    if (navigator.webdriver && !location.search.includes("delight=1")) return undefined;
    let stop: (() => void) | null = null;
    let live = true;
    const load = (): void => {
      void import("../../features/delight/delight-run").then((m) => { if (live) stop = m.startDelight(locale); }, () => undefined);
    };
    const idle = typeof requestIdleCallback === "function" ? requestIdleCallback(load, { timeout: IDLE_TIMEOUT_MS }) : window.setTimeout(load, IDLE_TIMEOUT_MS);
    return () => {
      live = false;
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(idle); else clearTimeout(idle);
      stop?.();
    };
  }, [locale]);
}
