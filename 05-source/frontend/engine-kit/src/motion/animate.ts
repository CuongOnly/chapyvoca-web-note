/**
 * @file 05-source/frontend/engine-kit/src/motion/animate.ts
 * @purpose Chuyển động bậc 1 (WAAPI) gắn với scope: tự huỷ khi game bị huỷ; giảm chuyển động → nhảy thẳng tới khung cuối
 * @exports animate
 * @reuses scope, motion/easings
 * @standards MOTION-MEDIA §1, rule 4, rule 8, PERFORMANCE §3 (chỉ nên animate transform/opacity)
 * @change openspec/changes/engine-core
 */
import type { Scope } from "../scope/scope";
import { EASE, motionReduced } from "./easings";

/** Ghi khung cuối thẳng vào style (khi không được chuyển động). */
function applyFinal(el: Element, frames: readonly Keyframe[]): void {
  const last = frames.at(-1);
  if (!last || !(el instanceof HTMLElement || el instanceof SVGElement)) return;
  for (const [prop, value] of Object.entries(last)) {
    if (prop === "offset" || prop === "easing" || prop === "composite" || value === undefined || value === null) continue;
    el.style.setProperty(prop.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), String(value));
  }
}

/** Chạy animation và chờ xong; scope đã đóng hoặc giảm chuyển động → kết thúc ngay ở khung cuối. */
export async function animate(el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions, scope: Scope): Promise<void> {
  if (scope.disposed) return;
  if (motionReduced(el instanceof HTMLElement ? el : document.documentElement) || typeof el.animate !== "function") {
    applyFinal(el, frames);
    return;
  }
  const anim = scope.track(el.animate(frames, { easing: EASE.out, fill: "forwards", ...opts }));
  try {
    await anim.finished;
    anim.commitStyles(); // giữ trạng thái cuối bằng style rồi huỷ: animation fill:forwards không tích tụ
    anim.cancel();
  } catch {
    // bị huỷ (scope dispose) là kết thúc bình thường, không phải lỗi
  }
}
