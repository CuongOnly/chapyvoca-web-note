/**
 * @file 05-source/frontend/engine-kit/src/i18n/locale-store.ts
 * @purpose Current UI locale with subscribe; persisted through an injected preference port (never localStorage)
 * @exports LocalePreferencePort, LocaleStore, createLocaleStore
 * @reuses dictionary.ts (Locale, DEFAULT_LOCALE, isLocale)
 * @standards SEC-12, CC-04
 * @change openspec/changes/add-i18n-vi-en
 */
import { DEFAULT_LOCALE, isLocale, type Locale } from "./dictionary";

/** Where the chosen locale is kept (host wires IndexedDB; tests use memory). Not S1. */
export interface LocalePreferencePort {
  load(): Promise<unknown>;
  save(locale: Locale): Promise<void>;
}

/** Observable current locale. */
export interface LocaleStore {
  readonly current: Locale;
  /** Persist and notify subscribers (no-op when unchanged). */
  set(locale: Locale): Promise<void>;
  /** Returns unsubscribe. */
  subscribe(listener: (locale: Locale) => void): () => void;
}

/** Starts at the saved locale, else DEFAULT_LOCALE ('vi'); unknown or unreadable saved values fall back to 'vi'. */
export async function createLocaleStore(port: LocalePreferencePort): Promise<LocaleStore> {
  const saved = await port.load().catch(() => undefined);
  let current: Locale = isLocale(saved) ? saved : DEFAULT_LOCALE;
  const listeners = new Set<(locale: Locale) => void>();
  return {
    get current() {
      return current;
    },
    async set(locale) {
      if (locale === current) return;
      current = locale;
      for (const listener of listeners) listener(locale);
      await port.save(locale);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
