/**
 * @file 05-source/frontend/app-classroom/src/app/shell-context.tsx
 * @purpose React glue for the shell (one window, ADR-0014): state + localizer, applies theme/lang, persists every change
 * @exports ShellProvider, useShell, useT
 * @reuses engine-kit (createLocalizer, applyDocumentLocale), ui (applyTheme, prefersReducedMotion), shell-state.ts
 * @standards CC-12, SEC-12, UX-05 (quiet wins), rule 7, rule 8 (reduced motion live)
 * @change openspec/changes/single-page-classroom
 */
import { applyDocumentLocale, createLocalizer, type ShellState } from "@classplay/engine-kit";
import type { Localizer } from "@classplay/contracts";
import type { PreferenceStore } from "@classplay/storage";
import { applyTheme, prefersReducedMotion } from "@classplay/ui";
import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import en from "../i18n/en.json";
import vi from "../i18n/vi.json";
import { saveShellState } from "./shell-state";

interface ShellValue {
  readonly state: ShellState;
  readonly t: Localizer["t"];
  readonly update: (patch: Partial<ShellState>) => void;
}

import { useI18nOverrides } from "./site-settings-context";
const ShellContext = createContext<ShellValue | null>(null);
const CATALOG = { vi, en };
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/** Live OS reduced-motion flag: re-renders when the setting changes mid-lesson. */
function useOsReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = matchMedia(REDUCED_QUERY);
      mq.addEventListener("change", onChange);
      return () => { mq.removeEventListener("change", onChange); };
    },
    () => prefersReducedMotion(),
    () => false,
  );
}

/** Theme + <html lang> follow the state; quiet mode or OS reduced motion always reduce motion. */
function useDocumentSync(state: ShellState): void {
  const reducedMotion = useOsReducedMotion();
  useEffect(() => {
    applyTheme(document.documentElement, { gradeBand: state.gradeBand, scheme: state.scheme, quiet: state.quiet, reducedMotion });
    applyDocumentLocale(document, state.locale);
  }, [state, reducedMotion]);
}

/** Persist every change after the first render. */
function usePersist(prefs: PreferenceStore, state: ShellState): void {
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    void saveShellState(prefs, state);
  }, [prefs, state]);
}

/** After hydrating a prerendered page with defaults, switch to the saved preferences (no hydration mismatch). */
function useRestore(restore: (() => Promise<ShellState>) | undefined, setState: (s: ShellState) => void): void {
  useEffect(() => {
    if (!restore) return undefined;
    let live = true;
    void restore().then((s) => { if (live) setState(s); });
    return () => { live = false; };
  }, [restore, setState]);
}

/** Provides shell state and `t()` to the tree. */
export function ShellProvider(props: {
  readonly prefs: PreferenceStore; readonly initial: ShellState;
  readonly restore?: () => Promise<ShellState>; readonly children: ReactNode;
}): ReactNode {
  const [state, setState] = useState(props.initial);
  useRestore(props.restore, setState);
  useDocumentSync(state);
  usePersist(props.prefs, state);
  const overrides = useI18nOverrides();
  const t = useMemo<Localizer["t"]>(() => {
    // dựng lại khi đổi ngôn ngữ hoặc khi quản trị xuất bản bản dịch mới (ADR-0013 §3: bản đóng gói → bản xuất bản phủ lên)
    const localizer = createLocalizer(state.locale, { catalog: CATALOG, overrides: { en: overrides } });
    return (key, params) => localizer.t(key, params);
  }, [state.locale, overrides]);
  const value = useMemo<ShellValue>(() => ({
    state,
    t,
    update: (patch) => { setState((prev) => ({ ...prev, ...patch })); }, // functional: rapid taps never lose a change
  }), [state, t]);
  return <ShellContext.Provider value={value}>{props.children}</ShellContext.Provider>;
}

/** Shell state and updater. */
export function useShell(): ShellValue {
  const value = useContext(ShellContext);
  if (!value) throw new Error("useShell outside ShellProvider");
  return value;
}

/** Translate function for the active locale. */
export function useT(): Localizer["t"] {
  return useShell().t;
}
