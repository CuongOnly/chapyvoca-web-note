/**
 * @file 05-source/frontend/engine-kit/src/i18n/dictionary.ts
 * @purpose Locale + dictionary types and pure helpers (merge layers, list a message's params)
 * @exports Locale, DEFAULT_LOCALE, LOCALES, isLocale, Dictionary, Catalog, mergeDictionaries, paramsOf
 * @reuses contracts.Localizer
 * @standards TS-01, CC-07
 * @change openspec/changes/add-i18n-vi-en
 */
import type { Localizer } from "@classplay/contracts";

/** Supported UI locales (same union as contracts.Localizer['locale']). */
export type Locale = Localizer["locale"];

/** Vietnamese is the default and the source of truth for every key. */
export const DEFAULT_LOCALE: Locale = "vi";

/** Every supported locale, default first. */
export const LOCALES: readonly Locale[] = ["vi", "en"];

/** Narrow an unknown value (e.g. a stored preference) to a Locale. */
export function isLocale(value: unknown): value is Locale {
  return value === "vi" || value === "en";
}

/** Flat key → message map, e.g. { "console.next": "Tiếp" }. */
export type Dictionary = Readonly<Record<string, string>>;

/** Dictionaries per locale; `vi` is required (source of truth). */
export type Catalog = { readonly vi: Dictionary } & { readonly en?: Dictionary };

/** Merge layers left→right (later wins); returns a new frozen object. */
export function mergeDictionaries(...layers: readonly Dictionary[]): Dictionary {
  return Object.freeze(Object.fromEntries(layers.flatMap((layer) => Object.entries(layer))));
}

const PARAM = /\{(\w+)\}/g;

/** Parameter names used by a message, unique, in order: "Chào {name}" → ["name"]. */
export function paramsOf(message: string): readonly string[] {
  const names = [...message.matchAll(PARAM)].map((m) => m[1] ?? "");
  return [...new Set(names)];
}
