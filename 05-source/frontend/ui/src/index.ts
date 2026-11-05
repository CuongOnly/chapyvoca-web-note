/**
 * @file 05-source/frontend/ui/src/index.ts
 * @purpose Barrel: the only TS import path for @classplay/ui (CSS: @classplay/ui/tokens.css, @classplay/ui/base.css)
 * @exports tokens, THEME_IDS, themeTokens, contrastRatio, applyTheme, defaultIntensity, prefersReducedMotion (+ types); stage components follow in ui-stage-components
 * @reuses -
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/ui-core
 */
export { THEME_IDS, themeTokens, tokens } from "./tokens/tokens";
export type { ColorRole, ThemeId, ThemeTokens } from "./tokens/tokens";
export { contrastRatio } from "./tokens/contrast";
export { applyTheme, defaultIntensity, prefersReducedMotion } from "./themes/theme";
export type { ThemeOptions } from "./themes/theme";
