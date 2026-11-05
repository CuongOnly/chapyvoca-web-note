/**
 * @file 05-source/frontend/app-classroom/src/routes/classroom/presentation.ts
 * @purpose Chế độ trình chiếu cho vùng game: Fullscreen API, dự phòng bằng CSS (Safari trên iPhone), phím F bật/tắt, Esc thoát
 * @exports usePresentation
 * @reuses -
 * @standards UX-03 (bàn phím/bút trình chiếu), ADR-0014, rule 4 (gỡ listener khi huỷ)
 * @change openspec/changes/single-page-classroom
 */
import { useCallback, useEffect, useState, type RefObject } from "react";

/** Đúng khi phím đang gõ vào ô nhập liệu (không bắt phím tắt). */
const typing = (t: EventTarget | null): boolean => t instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName);

/** Trạng thái toàn màn hình của `area`; `toggle()` vào/ra (toàn màn hình thật nếu được phép, nếu không thì lớp phủ cố định). */
export function usePresentation(area: RefObject<HTMLElement | null>): { readonly active: boolean; readonly toggle: () => void } {
  const [fallback, setFallback] = useState(false);
  const [native, setNative] = useState(false);
  const active = native || fallback;

  const toggle = useCallback(() => {
    const el = area.current;
    if (!el) return;
    if (document.fullscreenElement) { void document.exitFullscreen(); return; }
    if (fallback) { setFallback(false); return; }
    if (document.fullscreenEnabled) el.requestFullscreen().catch(() => { setFallback(true); });
    else setFallback(true);
  }, [area, fallback]);

  useEffect(() => {
    const onChange = (): void => { setNative(document.fullscreenElement === area.current); };
    const onKey = (e: KeyboardEvent): void => {
      if (typing(e.target) || e.repeat) return;
      if (e.key === "f" || e.key === "F") toggle();
      if (e.key === "Escape") setFallback(false); // toàn màn hình thật tự xử lý phím Esc
    };
    document.addEventListener("fullscreenchange", onChange);
    addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      removeEventListener("keydown", onKey);
    };
  }, [area, toggle]);

  return { active, toggle };
}
