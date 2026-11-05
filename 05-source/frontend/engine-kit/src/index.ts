/**
 * @file 05-source/frontend/engine-kit/src/index.ts
 * @purpose Barrel: the only import path other packages use for engine-kit
 * @exports i18n (add-i18n-vi-en); bridge/stage-channel (host-shell); scope, audio, quality, motion, fx, assets, bridge follow in engine-core / engine-audio
 * @reuses -
 * @standards TS-07 (public surface only), CC-01
 * @change openspec/changes/engine-core  (keep this header up to date as modules land)
 */
export { DEFAULT_LOCALE, LOCALES, isLocale, mergeDictionaries, paramsOf } from "./i18n/dictionary";
export type { Catalog, Dictionary, Locale } from "./i18n/dictionary";
export { formatMessage } from "./i18n/format-message";
export type { MessageParams } from "./i18n/format-message";
export { createLocalizer } from "./i18n/localizer";
export type { LocalizerOptions } from "./i18n/localizer";
export { formatDate, formatList, formatNumber, pluralCategory } from "./i18n/intl-format";
export { createLocaleStore } from "./i18n/locale-store";
export type { LocalePreferencePort, LocaleStore } from "./i18n/locale-store";
export { applyDocumentLocale } from "./i18n/document-locale";
export { createStageChannel, isShellState, toStudentPublic } from "./bridge/stage-channel";
export type { BroadcastChannelLike, ShellState, StageChannel, StageMessage } from "./bridge/stage-channel";
