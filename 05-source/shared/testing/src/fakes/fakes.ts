/**
 * @file 05-source/shared/testing/src/fakes/fakes.ts
 * @purpose Cổng giả cho GameContext: Rng có hạt giống (tái lập), âm thanh ghi lại cue, i18n trả lại khoá, chất lượng cố định — chỉ dùng trong test
 * @exports fakeRng, fakeAudio, fakeI18n, fakeQuality
 * @reuses contracts (Rng, AudioPort, AudioCue, Localizer, QualityPort, QualityTier)
 * @standards CC-13, rule 1 (ngẫu nhiên qua Rng)
 * @change openspec/changes/testing-kit
 */
import type { AudioCue, AudioPort, Localizer, QualityPort, QualityTier, Rng } from "@classplay/contracts";

const LCG_A = 1_103_515_245;
const LCG_C = 12_345;
const LCG_M = 2_147_483_648;

/** Rng tái lập (LCG — đủ cho test, không dùng cho sản phẩm). */
export function fakeRng(seed = 7): Rng {
  let s = seed;
  const next = (): number => { s = (s * LCG_A + LCG_C) % LCG_M; return s / LCG_M; };
  return { next, int: (m) => Math.floor(next() * m) };
}

/** Âm thanh giả: ghi lại các cue đã phát. */
export function fakeAudio(cues: AudioCue[] = []): AudioPort {
  return { play: (cue) => { cues.push(cue); }, stopAll: () => undefined };
}

/** i18n giả: trả lại khoá (+ tham số dạng JSON) để test so khớp ổn định. */
export function fakeI18n(): Localizer {
  return { locale: "vi", t: (k, p) => (p ? `${k}:${JSON.stringify(p)}` : k) };
}

/** Cổng chất lượng cố định. */
export function fakeQuality(tier: QualityTier = "high"): QualityPort {
  return { tier, onChange: () => () => undefined };
}
