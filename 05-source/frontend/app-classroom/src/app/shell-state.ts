/**
 * @file 05-source/frontend/app-classroom/src/app/shell-state.ts
 * @purpose Load/save the shell state (locale, grade band, scheme, quiet) from preferences, validating each stored field
 * @exports DEFAULT_SHELL_STATE, loadShellState, saveShellState
 * @reuses engine-kit (ShellState, isLocale), ui (THEME_IDS), storage (PreferenceStore)
 * @standards CC-01 (logic only, no React), SEC-12, TS-03
 * @change openspec/changes/host-shell
 */
import { isLocale, type ShellState } from "@classplay/engine-kit";
import { THEME_IDS } from "@classplay/ui";
import type { PreferenceStore } from "@classplay/storage";

/** First-start state: Vietnamese, grades 1–2, light, quiet off. */
export const DEFAULT_SHELL_STATE: ShellState = { locale: "vi", gradeBand: "g1-2", scheme: "light", quiet: false };

/** Each stored field is checked on its own, so one corrupted value never resets the others. */
export async function loadShellState(prefs: PreferenceStore): Promise<ShellState> {
  const [locale, gradeBand, scheme, quiet] = await Promise.all([
    prefs.get("locale"), prefs.get("gradeBand"), prefs.get("scheme"), prefs.get("quiet"),
  ]);
  const d = DEFAULT_SHELL_STATE;
  return {
    locale: isLocale(locale) ? locale : d.locale,
    gradeBand: THEME_IDS.find((id) => id === gradeBand) ?? d.gradeBand,
    scheme: scheme === "light" || scheme === "dark" ? scheme : d.scheme,
    quiet: typeof quiet === "boolean" ? quiet : d.quiet,
  };
}

/** Persist every field (IndexedDB; never localStorage). */
export async function saveShellState(prefs: PreferenceStore, state: ShellState): Promise<void> {
  await Promise.all([
    prefs.set("locale", state.locale), prefs.set("gradeBand", state.gradeBand),
    prefs.set("scheme", state.scheme), prefs.set("quiet", state.quiet),
  ]);
}
