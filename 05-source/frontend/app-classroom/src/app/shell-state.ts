/**
 * @file 05-source/frontend/app-classroom/src/app/shell-state.ts
 * @purpose Load/save the shell state (locale, grade band, scheme, quiet) from preferences, validating each stored field
 * @exports DEFAULT_SHELL_STATE, SiteShellDefaults, loadShellState, saveShellState
 * @reuses engine-kit (ShellState, isLocale), ui (THEME_IDS), storage (PreferenceStore)
 * @standards CC-01 (logic only, no React), SEC-12, TS-03
 * @change openspec/changes/host-shell
 */
import { isLocale, type ShellState } from "@classplay/engine-kit";
import { THEME_IDS } from "@classplay/ui";
import type { PreferenceStore } from "@classplay/storage";

/** First-start state: Vietnamese, grades 1–2, light, quiet off. */
export const DEFAULT_SHELL_STATE: ShellState = { locale: "vi", gradeBand: "g1-2", scheme: "light", quiet: false };

/** Mặc định của quản trị (ADR-0013): dùng khi giáo viên chưa tự chọn. */
export interface SiteShellDefaults { readonly locale: "vi" | "en"; readonly gradeBand: string; readonly quiet: boolean; readonly englishEnabled: boolean }

/** Trạng thái mặc định sau khi áp mặc định của quản trị. */
function defaultsWith(site: SiteShellDefaults | null): ShellState {
  const base = DEFAULT_SHELL_STATE;
  if (!site) return base;
  return { ...base, locale: site.locale, gradeBand: THEME_IDS.find((id) => id === site.gradeBand) ?? base.gradeBand, quiet: site.quiet };
}

/** Each stored field is checked on its own, so one corrupted value never resets the others; English off → always Vietnamese. */
export async function loadShellState(prefs: PreferenceStore, site: SiteShellDefaults | null = null): Promise<ShellState> {
  const [locale, gradeBand, scheme, quiet] = await Promise.all([
    prefs.get("locale"), prefs.get("gradeBand"), prefs.get("scheme"), prefs.get("quiet"),
  ]);
  const d = defaultsWith(site);
  const allowed = isLocale(locale) && (site?.englishEnabled !== false || locale === "vi");
  return {
    locale: allowed ? locale : d.locale,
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
