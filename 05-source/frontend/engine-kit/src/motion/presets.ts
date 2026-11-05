/**
 * @file 05-source/frontend/engine-kit/src/motion/presets.ts
 * @purpose Công thức chuyển động dùng lại: pop (tên được gọi), floatIn (hiện ra), stagger (lần lượt), spinTo (quay tới góc đã quyết)
 * @exports presets
 * @reuses motion/animate, motion/easings
 * @standards MOTION-MEDIA §1 (bậc 1), rule 1 (spinTo chỉ quay tới kết quả đã quyết), DESIGN-SYSTEM §5
 * @change openspec/changes/engine-core
 */
import type { Scope } from "../scope/scope";
import { animate } from "./animate";
import { DURATION, EASE } from "./easings";

const STAGGER_MS = 60;

/** Bộ công thức chuyển động; mọi hàm tôn trọng giảm chuyển động và scope. */
export const presets = {
  /** Nảy nhẹ (tên được gọi, huy hiệu). */
  pop: (el: Element, scope: Scope): Promise<void> =>
    animate(el, [{ transform: "scale(.6)", opacity: 0 }, { transform: "scale(1.06)", opacity: 1, offset: 0.7 }, { transform: "scale(1)", opacity: 1 }],
      { duration: DURATION.base }, scope),
  /** Hiện ra từ dưới lên. */
  floatIn: (el: Element, scope: Scope): Promise<void> =>
    animate(el, [{ transform: "translateY(12px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: DURATION.calm }, scope),
  /** Hiện lần lượt nhiều phần tử. */
  stagger: (els: readonly Element[], scope: Scope): Promise<void> =>
    Promise.all(els.map((el, i) => animate(el, [{ transform: "translateY(8px)", opacity: 0 }, { transform: "none", opacity: 1 }],
      { duration: DURATION.base, delay: i * STAGGER_MS }, scope))).then(() => undefined),
  /** Quay từ `from` tới góc `to` đã được domain quyết định trước (rule 1), giảm tốc dài trong `ms`. */
  spinTo: (el: Element, turn: { readonly from: number; readonly to: number; readonly ms: number }, scope: Scope): Promise<void> =>
    animate(el, [{ transform: `rotate(${String(turn.from)}deg)` }, { transform: `rotate(${String(turn.to)}deg)` }], { duration: turn.ms, easing: EASE.spin }, scope),
};
