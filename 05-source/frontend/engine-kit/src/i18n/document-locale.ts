/**
 * @file 05-source/frontend/engine-kit/src/i18n/document-locale.ts
 * @purpose Keep <html lang/dir> in step with the UI locale (screen readers, hyphenation, fonts)
 * @exports applyDocumentLocale
 * @reuses dictionary.ts (Locale)
 * @standards MOB-04
 * @change openspec/changes/add-i18n-vi-en
 */
import type { Locale } from "./dictionary";

/** Sets <html lang> and dir="ltr" for the locale. */
export function applyDocumentLocale(doc: Document, locale: Locale): void {
  const root = doc.documentElement;
  root.setAttribute("lang", locale);
  root.setAttribute("dir", "ltr");
}
