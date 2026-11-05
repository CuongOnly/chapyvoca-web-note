/**
 * @file 05-source/frontend/engine-kit/src/i18n/intl-format.ts
 * @purpose Locale-aware number/date/list formatting and plural category, with Intl objects cached per locale
 * @exports formatNumber, formatDate, formatList, pluralCategory
 * @reuses dictionary.ts (Locale)
 * @standards TS-08, CC-07, ALG-12 (no per-call allocation of Intl objects)
 * @change openspec/changes/add-i18n-vi-en
 */
import type { Locale } from "./dictionary";

/** BCP 47 tag per UI locale. */
const tagOf = (locale: Locale): string => (locale === "vi" ? "vi-VN" : "en-US");

/** Memoise one Intl object per (kind, locale, style). */
function cached<T>(make: (tag: string) => T): (locale: Locale) => T {
  const cache = new Map<Locale, T>();
  return (locale) => {
    let value = cache.get(locale);
    if (value === undefined) {
      value = make(tagOf(locale));
      cache.set(locale, value);
    }
    return value;
  };
}

const numberFmt = cached((tag) => new Intl.NumberFormat(tag));
const shortDate = cached((tag) => new Intl.DateTimeFormat(tag, { dateStyle: "short" }));
const longDate = cached((tag) => new Intl.DateTimeFormat(tag, { dateStyle: "long" }));
const listFmt = cached((tag) => new Intl.ListFormat(tag, { style: "long", type: "conjunction" }));
const plurals = cached((tag) => new Intl.PluralRules(tag));

/** 1250 → "1.250" (vi) / "1,250" (en). */
export function formatNumber(value: number, locale: Locale): string {
  return numberFmt(locale).format(value);
}

/** Date in the locale's short or long style. */
export function formatDate(date: Date, locale: Locale, style: "short" | "long" = "short"): string {
  return (style === "long" ? longDate : shortDate)(locale).format(date);
}

/** ["An","Bình","Chi"] → "An, Bình và Chi" (vi) / "An, Bình, and Chi" (en). */
export function formatList(items: readonly string[], locale: Locale): string {
  return listFmt(locale).format(items);
}

/** Plural category used to pick `<key>.one` / `<key>.other`. */
export function pluralCategory(count: number, locale: Locale): Intl.LDMLPluralRule {
  return plurals(locale).select(count);
}
