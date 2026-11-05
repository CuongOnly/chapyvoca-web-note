/**
 * @file 05-source/frontend/app-classroom/src/app/shell-context.tsx
 * @purpose React glue for the shell: state + localizer, applies theme/lang, persists (Console) and mirrors over the stage channel
 * @exports ShellProvider, useShell, useT, ShellRole
 * @reuses engine-kit (createLocalizer, applyDocumentLocale, createStageChannel), ui (applyTheme, prefersReducedMotion), shell-state.ts
 * @standards CC-12, SEC-03, SEC-12, UX-05 (quiet wins), rule 7
 * @change openspec/changes/host-shell
 */
import { applyDocumentLocale, createLocalizer, createStageChannel, type ShellState } from "@classplay/engine-kit";
import type { Localizer } from "@classplay/contracts";
import type { PreferenceStore } from "@classplay/storage";
import { applyTheme, prefersReducedMotion } from "@classplay/ui";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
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

/** Theme + <html lang> follow the state; quiet mode or OS reduced motion always reduce motion. */
function useDocumentSync(state: ShellState): void {
  useEffect(() => {
    applyTheme(document.documentElement, {
      gradeBand: state.gradeBand, scheme: state.scheme, quiet: state.quiet, reducedMotion: prefersReducedMotion(),
    });
    applyDocumentLocale(document, state.locale);
  }, [state]);
}

/** Wires the stage channel: Console answers hellos and broadcasts changes; Stage asks once and follows. */
function useStageSync(role: ShellRole, state: ShellState, setState: (s: ShellState) => void): void {
  const channel = useMemo(() => (typeof BroadcastChannel === "undefined" ? null : createStageChannel()), []);
  const latest = useRef(state);
  latest.current = state;
  useEffect(() => {
    if (!channel) return undefined;
    const stop = channel.subscribe((m) => {
      if (role === "stage" && m.type === "shell.state") setState(m.state);
      if (role !== "stage" && m.type === "stage.hello") channel.post({ v: 1, type: "shell.state", state: latest.current });
    });
    if (role === "stage") channel.post({ v: 1, type: "stage.hello" });
    return () => {
      stop();
      channel.close();
    };
  }, [channel, role, setState]);
  useEffect(() => {
    if (role !== "stage") channel?.post({ v: 1, type: "shell.state", state });
  }, [channel, role, state]);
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

/** Provides shell state and `t()` to the tree. */
export function ShellProvider(props: { readonly role: ShellRole; readonly prefs: PreferenceStore; readonly initial: ShellState; readonly children: ReactNode }): ReactNode {
  const { role, prefs } = props;
  const [state, setState] = useState(props.initial);
  useDocumentSync(state);
  useStageSync(role, state, setState);
  usePersist(role, prefs, state);
  const value = useMemo<ShellValue>(() => {
    const localizer = createLocalizer(state.locale, { catalog: CATALOG });
    return {
    state,
    t: (key, params) => localizer.t(key, params),
    update: (patch) => {
      if (role !== "stage") setState((prev) => ({ ...prev, ...patch })); // functional: rapid taps never lose a change
    },
    };
  }, [role, state]);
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
