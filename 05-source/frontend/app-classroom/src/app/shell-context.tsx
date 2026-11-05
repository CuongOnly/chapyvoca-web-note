/**
 * @file 05-source/frontend/app-classroom/src/app/shell-context.tsx
 * @purpose React glue for the shell: state + localizer, applies theme/lang, persists (Console) and mirrors over the stage channel
 * @exports ShellProvider, useShell, useT, ShellRole
 * @reuses engine-kit (createLocalizer, applyDocumentLocale, createStageChannel), ui (applyTheme, prefersReducedMotion), shell-state.ts
 * @standards CC-12, SEC-03, SEC-12, UX-05 (quiet wins), rule 4 (cleanup), rule 7, rule 8 (reduced motion live)
 * @change openspec/changes/host-shell
 */
import { applyDocumentLocale, createLocalizer, createStageChannel, type ShellState, type StageChannel } from "@classplay/engine-kit";
import type { Localizer } from "@classplay/contracts";
import type { PreferenceStore } from "@classplay/storage";
import { applyTheme, prefersReducedMotion } from "@classplay/ui";
import { createContext, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import en from "../i18n/en.json";
import vi from "../i18n/vi.json";
import { saveShellState } from "./shell-state";

/** Console owns and persists the state; Stage only mirrors it. */
export type ShellRole = "console" | "stage" | "home";

interface ShellValue {
  readonly state: ShellState;
  readonly t: Localizer["t"];
  /** Console/home only; the Stage ignores updates. */
  readonly update: (patch: Partial<ShellState>) => void;
}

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

/** Wires the stage channel (created and closed in one effect): Console answers hellos and broadcasts; Stage asks once and follows. */
function useStageSync(role: ShellRole, state: ShellState, setState: (s: ShellState) => void): void {
  const channel = useRef<StageChannel | null>(null);
  const latest = useRef(state);
  latest.current = state;
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return undefined;
    const ch = createStageChannel();
    channel.current = ch;
    const stop = ch.subscribe((m) => {
      if (role === "stage" && m.type === "shell.state") setState(m.state);
      if (role !== "stage" && m.type === "stage.hello") ch.post({ v: 1, type: "shell.state", state: latest.current });
    });
    ch.post(role === "stage" ? { v: 1, type: "stage.hello" } : { v: 1, type: "shell.state", state: latest.current });
    return () => {
      stop();
      ch.close();
      channel.current = null;
    };
  }, [role, setState]);
  useEffect(() => {
    if (role !== "stage") channel.current?.post({ v: 1, type: "shell.state", state });
  }, [role, state]);
}

/** Console/home persist every change after the first render (the Stage never writes). */
function usePersist(role: ShellRole, prefs: PreferenceStore, state: ShellState): void {
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (role !== "stage") void saveShellState(prefs, state);
  }, [prefs, role, state]);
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
  readonly role: ShellRole; readonly prefs: PreferenceStore; readonly initial: ShellState;
  readonly restore?: () => Promise<ShellState>; readonly children: ReactNode;
}): ReactNode {
  const { role, prefs } = props;
  const [state, setState] = useState(props.initial);
  useRestore(props.restore, setState);
  useDocumentSync(state);
  useStageSync(role, state, setState);
  usePersist(role, prefs, state);
  const t = useMemo<Localizer["t"]>(() => {
    const localizer = createLocalizer(state.locale, { catalog: CATALOG }); // rebuilt only when the language changes
    return (key, params) => localizer.t(key, params);
  }, [state.locale]);
  const value = useMemo<ShellValue>(() => ({
    state,
    t,
    update: (patch) => {
      if (role !== "stage") setState((prev) => ({ ...prev, ...patch })); // functional: rapid taps never lose a change
    },
  }), [role, state, t]);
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
