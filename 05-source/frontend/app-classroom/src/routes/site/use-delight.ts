/**
 * @file 05-source/frontend/app-classroom/src/routes/site/use-delight.ts
 * @purpose Mồi hiệu ứng trang công khai (nằm trong khung chính nên chỉ vài dòng): đợi trang rảnh (requestIdleCallback, dự phòng hẹn giờ) rồi mới tải chunk zone-delight; truyền cài đặt quản trị "mascot.*" (đổi → dựng lại Chapy); "Mức hiệu ứng: tắt" → không tải gì; trình duyệt tự động hoá (test) không tải để không che nút khi bấm thử; rời trang → dừng
 * @exports useDelight
 * @reuses features/delight/delight-run (nạp lười)
 * @standards PERFORMANCE §3, §8 (khung chính ≤ 250 KB: phần nặng ở chunk riêng, nạp sau)
 * @change openspec/changes/add-mascot-studio
 */
import { useEffect, useMemo } from "react";

const IDLE_TIMEOUT_MS = 2500;

/** Chỉ các khoá liên quan (đối tượng mới khi giá trị thật sự đổi). */
function pickDelight(s: Readonly<Record<string, unknown>>): { readonly key: string; readonly picked: Readonly<Record<string, unknown>> } {
  const entries = Object.entries(s).filter(([k]) => k.startsWith("mascot.") || k === "look.effects").sort(([a], [b]) => a.localeCompare(b));
  return { key: JSON.stringify(entries), picked: Object.fromEntries(entries) };
}

/** Bật hiệu ứng sau khi trang rảnh. */
export function useDelight(locale: "vi" | "en", settings: Readonly<Record<string, unknown>>): void {
  const { key, picked } = pickDelight(settings);
  const stable = useMemo(() => picked, [key]); // `key` mô tả đủ nội dung → cùng đối tượng khi cài đặt không đổi
  useEffect(() => {
    if (navigator.webdriver && !location.search.includes("delight=1")) return undefined;
    if (stable["look.effects"] === "off") return undefined;
    let stop: (() => void) | null = null;
    let live = true;
    const load = (): void => {
      void import("../../features/delight/delight-run").then((m) => { if (live) stop = m.startDelight(locale, stable); }, () => undefined);
    };
    const idle = typeof requestIdleCallback === "function" ? requestIdleCallback(load, { timeout: IDLE_TIMEOUT_MS }) : window.setTimeout(load, IDLE_TIMEOUT_MS);
    return () => {
      live = false;
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(idle); else clearTimeout(idle);
      stop?.();
    };
  }, [locale, stable]);
}
