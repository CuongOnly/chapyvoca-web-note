/**
 * @file 05-source/frontend/engine-kit/src/i18n/localizer.ts
 * @purpose contracts.Localizer over layered dictionaries (bundled + published overrides); fallback locale → vi → key
 * @exports createLocalizer(locale, options), LocalizerOptions
 * @reuses dictionary.ts, format-message.ts, intl-format.ts (plural rules)
 * @standards CC-04, TS-07, rule 7 (vi default, en fallback chain)
 * @change openspec/changes/add-i18n-vi-en
 */
import type { Localizer } from "@classplay/contracts";
import { DEFAULT_LOCALE, mergeDictionaries, type Catalog, type Dictionary, type Locale } from "./dictionary";
import { formatMessage, type MessageParams } from "./format-message";
import { pluralCategory } from "./intl-format";

/** Inputs of createLocalizer. */
export interface LocalizerOptions {
  readonly catalog: Catalog;
  /** Published overrides (translation manager, ADR-0013 §3); applied on top of bundled dictionaries. */
  readonly overrides?: Partial<Readonly<Record<Locale, Dictionary>>>;
  /** Called once per missing key and locale (dev warning / telemetry); never throws. */
  readonly onMissing?: (key: string, locale: Locale) => void;
}

/** Bundled dictionary of a locale with its published overrides on top. */
function layer(options: LocalizerOptions, locale: Locale): Dictionary {
  const bundled = locale === "vi" ? options.catalog.vi : (options.catalog.en ?? {});
  const published = locale === "vi" ? options.overrides?.vi : options.overrides?.en;
  return mergeDictionaries(bundled, published ?? {});
}

/** Own string entry only (keys like "toString" or "__proto__" must not reach Object.prototype). */
function own(dict: Dictionary, key: string): string | undefined {
  const value: unknown = Object.getOwnPropertyDescriptor(dict, key)?.value;
  return typeof value === "string" ? value : undefined;
}

/** Message for `key`, trying the plural sibling (`key.one` / `key.other`) when params carry a numeric count. */
function lookup(dict: Dictionary, key: string, locale: Locale, params?: MessageParams): string | undefined {
  const count = params?.["count"];
  if (typeof count === "number") {
    const plural = own(dict, `${key}.${pluralCategory(count, locale)}`) ?? own(dict, `${key}.other`);
    if (plural !== undefined) return plural;
  }
  return own(dict, key);
}

/** contracts.Localizer over layered dictionaries. Fallback: active locale → vi → key. Never throws. */
export function createLocalizer(locale: Locale, options: LocalizerOptions): Localizer {
  const active = layer(options, locale);
  const fallback = locale === DEFAULT_LOCALE ? active : layer(options, DEFAULT_LOCALE);
  const reported = new Set<string>();
  const report = (key: string): void => {
    if (reported.has(key)) return;
    reported.add(key);
    options.onMissing?.(key, locale);
  };
  return {
    locale,
    t(key: string, params?: MessageParams): string {
      const own = lookup(active, key, locale, params);
      if (own !== undefined && own !== "") return formatMessage(own, params);
      report(key);
      const vi = lookup(fallback, key, DEFAULT_LOCALE, params);
      return vi !== undefined && vi !== "" ? formatMessage(vi, params) : key;
    },
  };
}
