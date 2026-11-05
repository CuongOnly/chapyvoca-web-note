/**
 * @file 05-source/frontend/engine-kit/src/quality/governor.ts
 * @purpose Hạ/nâng tier chất lượng theo p95 thời gian khung, có độ trễ (hysteresis) để không nhảy tier liên tục (PERFORMANCE §2)
 * @exports GovernorOptions, QualityGovernor, createQualityGovernor
 * @reuses quality/frame-sampler, contracts.QualityPort
 * @standards ALG-13
 * @change openspec/changes/engine-core
 */
import type { QualityPort, QualityTier } from "@classplay/contracts";
import { createFrameSampler } from "./frame-sampler";

/** Ngưỡng (ms) và thời gian giữ (ms) trước khi đổi tier. */
export interface GovernorOptions {
  /** p95 trên mức này kéo dài holdDownMs → hạ một bậc. */
  readonly downAboveMs: number;
  /** p95 dưới mức này kéo dài holdUpMs → nâng một bậc. */
  readonly upBelowMs: number;
  readonly holdDownMs: number;
  readonly holdUpMs: number;
}

/** QualityPort có thêm hàm nạp mẫu. */
export interface QualityGovernor extends QualityPort {
  sample(dtMs: number, nowMs: number): void;
}

const DEFAULTS: GovernorOptions = { downAboveMs: 22, upBelowMs: 14, holdDownMs: 2000, holdUpMs: 10_000 };
const ORDER: readonly QualityTier[] = ["low", "medium", "high"];

/** Bậc kề trên/dưới (giữ nguyên nếu đã ở biên). */
const shift = (t: QualityTier, d: 1 | -1): QualityTier => ORDER.at(Math.min(ORDER.length - 1, Math.max(0, ORDER.indexOf(t) + d))) ?? t;

/** Tạo governor bắt đầu ở `initial`. */
export function createQualityGovernor(initial: QualityTier, opts: Partial<GovernorOptions> = {}): QualityGovernor {
  const o = { ...DEFAULTS, ...opts };
  const sampler = createFrameSampler();
  const listeners = new Set<(t: QualityTier) => void>();
  let tier = initial;
  let slowSince: number | null = null;
  let fastSince: number | null = null;
  const change = (t: QualityTier, now: number): void => {
    if (t === tier) return;
    tier = t;
    sampler.reset();
    slowSince = null;
    fastSince = now; // sau khi đổi, phải ổn định đủ holdUpMs mới được nâng lại
    for (const l of listeners) l(t);
  };
  return {
    get tier() { return tier; },
    onChange(l) { listeners.add(l); return () => { listeners.delete(l); }; },
    sample(dt, now) {
      sampler.push(dt); // không cần khởi động: thời gian giữ (hold) đã lọc cú giật đơn lẻ
      const p = sampler.p95();
      slowSince = p > o.downAboveMs ? (slowSince ?? now) : null;
      fastSince = p < o.upBelowMs ? (fastSince ?? now) : null;
      if (slowSince !== null && now - slowSince >= o.holdDownMs) change(shift(tier, -1), now);
      else if (fastSince !== null && now - fastSince >= o.holdUpMs) change(shift(tier, 1), now);
    },
  };
}
