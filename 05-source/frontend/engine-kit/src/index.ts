/**
 * @file 05-source/frontend/engine-kit/src/index.ts
 * @purpose Barrel: the only import path other packages use for engine-kit
 * @exports i18n, bridge/stage-channel, scope, frame-loop, quality (sampler/governor/probe), motion (tokens/animate/presets), fx/particle-pool; audio + assets theo sau ở engine-audio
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
export { createScope } from "./scope/scope";
export type { Cancellable, Scope, ScopeStats } from "./scope/scope";
export { createFrameLoop, sharedFrameLoop } from "./scheduler/frame-loop";
export type { FrameLoop, FrameTask } from "./scheduler/frame-loop";
export { quickselect } from "./quality/quickselect";
export { createFrameSampler } from "./quality/frame-sampler";
export type { FrameSampler } from "./quality/frame-sampler";
export { createQualityGovernor } from "./quality/governor";
export type { GovernorOptions, QualityGovernor } from "./quality/governor";
export { detectSoftwareGpu, probeTier, readDeviceHints } from "./quality/probe";
export type { DeviceHints, GlProbe } from "./quality/probe";
export { DURATION, EASE, motionReduced } from "./motion/easings";
export { animate } from "./motion/animate";
export { presets } from "./motion/presets";
export { createParticlePool, particleCap } from "./fx/particle-pool";
export type { ParticleCanvas, ParticlePool } from "./fx/particle-pool";
export { createConfetti } from "./fx/confetti";
export type { Confetti } from "./fx/confetti";
export { createSynthAudio } from "./audio/synth-audio";
export type { SynthAudio, SynthOptions } from "./audio/synth-audio";
