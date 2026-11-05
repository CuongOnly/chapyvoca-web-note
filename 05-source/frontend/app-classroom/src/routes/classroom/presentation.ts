/**
 * @file 05-source/frontend/app-classroom/src/routes/classroom/presentation.ts
 * @purpose Presentation mode for the in-page stage area: Fullscreen API with a CSS fallback (iPhone Safari), F toggles, Esc exits
 * @exports usePresentation
 * @reuses -
 * @standards UX-03 (keyboard/clicker), ADR-0014, rule 4 (listeners removed)
 * @change openspec/changes/single-page-classroom
 */
import { useCallback, useEffect, useState, type RefObject } from "react";

/** True when keystrokes belong to a form control. */
const typing = (t: EventTarget | null): boolean => t instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName);

/** Full-screen state of `area`; `toggle()` enters/leaves (native full screen when allowed, otherwise a fixed overlay). */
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
      if (e.key === "Escape") setFallback(false); // native full screen handles its own Esc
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
