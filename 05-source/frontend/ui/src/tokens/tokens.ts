/**
 * @file 05-source/frontend/ui/src/tokens/tokens.ts
 * @purpose Typed design tokens for TS (canvas games, contrast checks); generated literals from tokens.json
 * @exports tokens, THEME_IDS, themeTokens, ThemeId, ColorRole, ThemeTokens
 * @reuses tokens.generated.ts (pnpm tokens:build), contracts.GradeBand/Intensity
 * @standards TS-01, CC-01
 * @change openspec/changes/ui-core
 */
import type { GradeBand, Intensity } from "@classplay/contracts";
import { TOKENS } from "./tokens.generated";

/** Grade-band theme ids (same union as contracts.GradeBand). */
export type ThemeId = GradeBand;

/** Colour roles every theme defines (DESIGN-SYSTEM §2: by role, not by hue). */
export type ColorRole = keyof typeof TOKENS.dark;

/** One theme: default intensity, touch-target size and colours. */
export interface ThemeTokens {
  readonly intensity: Intensity;
  readonly targetPx: number;
  readonly color: Readonly<Record<ColorRole, string>>;
}

/** All design tokens; themes typed against contracts so a new grade band fails to compile until it has a theme. */
export const tokens: typeof TOKENS & { readonly themes: Readonly<Record<ThemeId, ThemeTokens>> } = TOKENS;

/** Theme ids in curriculum order. */
export const THEME_IDS: readonly ThemeId[] = ["preschool", "g1-2", "g3-5", "g6-9", "g10-11"];

const BY_ID = new Map<string, ThemeTokens>(Object.entries(tokens.themes));

/** Tokens of one theme (falls back to g1-2, the default theme, for an unknown id from stored data). */
export function themeTokens(id: ThemeId): ThemeTokens {
  return BY_ID.get(id) ?? tokens.themes["g1-2"];
}
