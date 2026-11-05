/**
 * @file 05-source/frontend/ui/src/themes/theme.ts
 * @purpose Apply a grade-band theme as data attributes (theme, intensity, scheme, motion); quiet/reduced motion always win
 * @exports ThemeOptions, applyTheme, defaultIntensity, prefersReducedMotion
 * @reuses tokens.ts (default intensity per band); CSS in tokens.css reacts to the attributes
 * @standards CC-01, MOB-*, SEC-24 (attributes only, no inline HTML), rule 8 (a11y)
 * @change openspec/changes/ui-core
 */
import type { GradeBand, Intensity } from "@classplay/contracts";
import { themeTokens } from "../tokens/tokens";

/** How to theme a root element (Console, Stage or remote). */
export interface ThemeOptions {
  readonly gradeBand: GradeBand;
  /** Teacher's choice; defaults to the band's intensity (DESIGN-SYSTEM §1). */
  readonly intensity?: Intensity;
  readonly scheme?: "light" | "dark";
  /** Teacher quiet mode. */
  readonly quiet?: boolean;
  /** OS prefers-reduced-motion (pass prefersReducedMotion()). */
  readonly reducedMotion?: boolean;
}

/** Default intensity of a grade band (DESIGN-SYSTEM §1). */
export function defaultIntensity(gradeBand: GradeBand): Intensity {
  return themeTokens(gradeBand).intensity;
}

/** True when the OS asks for reduced motion (false when matchMedia is unavailable). */
export function prefersReducedMotion(win: { readonly matchMedia?: Window["matchMedia"] } = globalThis): boolean {
  return typeof win.matchMedia === "function" && win.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Writes data-theme / data-intensity / data-scheme / data-motion on `root` (no inline styles). */
export function applyTheme(root: HTMLElement, options: ThemeOptions): void {
  const reduced = options.quiet === true || options.reducedMotion === true;
  root.setAttribute("data-theme", options.gradeBand);
  root.setAttribute("data-intensity", options.intensity ?? defaultIntensity(options.gradeBand));
  root.setAttribute("data-scheme", options.scheme ?? "light");
  root.setAttribute("data-motion", reduced ? "reduced" : "full");
}
