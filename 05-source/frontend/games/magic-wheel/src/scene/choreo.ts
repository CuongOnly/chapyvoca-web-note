/**
 * @file 05-source/frontend/games/magic-wheel/src/scene/choreo.ts
 * @purpose Biên đạo GSAP kiểu hoạt hình: mở màn hồi hộp (sân khấu tối, hai đèn quét, trống dồn, đĩa run, đèn hội tụ), đung đưa chờ, lấy đà + nén, bung giãn, quay chậm dần, kim bật mỗi vạch (một tween dùng lại), vượt đà rồi lắc về, thẻ tên bật ra, ô thắng sáng nhịp (chỉ opacity); mọi tween thuộc một gsap.context do scope huỷ
 * @exports SpinPlan, Choreo, createChoreo
 * @reuses gsap (ADR-0002), engine-kit (Scope), logic/wheel-math (sliceAt), scene/wheel-view
 * @standards rule 1 (chỉ diễn tới kết quả đã có), rule 4 (revert khi destroy), rule 8 (≤ 3 nháy/giây), MOTION-MEDIA §1–§2, PERFORMANCE §4 (chỉ transform/opacity, không tạo tween mỗi khung)
 * @change openspec/changes/game-magic-wheel
 */
import type { AudioCue } from "@classplay/contracts";
import type { Scope } from "@classplay/engine-kit";
import { gsap } from "gsap";
import { sliceAt } from "../logic/wheel-math";
import type { WheelView } from "./wheel-view";

/** Kế hoạch một lượt quay (đã tính từ kết quả quyết định trước). */
export interface SpinPlan { readonly to: number; readonly overshoot: number; readonly durationS: number; readonly n: number }

/** Điều khiển chuyển động của game. */
export interface Choreo {
  rotation(): number;
  idle(): void;
  stopIdle(): void;
  /** Mở màn hồi hộp: tối dần, hai đèn quét, trống dồn, đĩa run — rồi đèn hội tụ vào vòng quay và gọi onDone. */
  prelude(seconds: number, onDone: () => void): void;
  /** Tắt đèn sân khấu (khi công bố). */
  lightsOut(): void;
  spin(plan: SpinPlan, onDone: () => void): void;
  place(rotationDeg: number): void;
  reveal(): void;
  pause(): void;
  resume(): void;
}

const WIND_UP_DEG = 12;
/** Kim bật tối đa ~16 lần/giây (lúc quay nhanh, mắt không phân biệt hơn). */
const KICK_GAP_S = 0.06;

/** Timeline một lượt quay: lấy đà + nén → bung giãn (chồng lên lúc bắt đầu quay) → chậm dần quá đích một chút → lắc về đúng ô. */
function spinTimeline(disc: HTMLElement, plan: SpinPlan, tick: () => void, onDone: () => void): gsap.core.Timeline {
  return gsap.timeline({ onComplete: onDone })
    .to(disc, { rotation: `-=${String(WIND_UP_DEG)}`, scaleX: 1.05, scaleY: 0.95, duration: 0.4, ease: "power2.inOut" })
    .to(disc, { scaleX: 1, scaleY: 1, duration: 0.7, ease: "elastic.out(1, 0.45)" }, ">")
    .to(disc, { rotation: plan.to + plan.overshoot, duration: plan.durationS, ease: "power4.out", onUpdate: tick }, "<")
    .to(disc, { rotation: plan.to, duration: 0.55, ease: "sine.inOut", onUpdate: tick });
}

/** Góc hội tụ của hai đèn (độ): đèn trái nghiêng sang phải, đèn phải nghiêng sang trái, cùng chiếu vào vòng quay. */
const AIM_DEG = 18;
const SWEEP_DEG = 34;
const TREMBLE_S = 0.12;

/** Timeline mở màn: lớp tối, hai đèn quét ngược chiều nhau (qua lại một lần), đĩa run nhẹ, rồi hai đèn hội tụ. */
function preludeTimeline(view: WheelView, seconds: number, onDone: () => void): gsap.core.Timeline {
  const { dim, beamA, beamB } = view.spot;
  const half = seconds / 2;
  return gsap.timeline({ onComplete: onDone })
    .to(dim, { opacity: 1, duration: 0.35, ease: "power1.out" })
    .fromTo(beamA, { opacity: 0, rotation: SWEEP_DEG }, { opacity: 1, rotation: -SWEEP_DEG, duration: half, ease: "sine.inOut", yoyo: true, repeat: 1 }, "<0.05")
    .fromTo(beamB, { opacity: 0, rotation: -SWEEP_DEG }, { opacity: 1, rotation: SWEEP_DEG, duration: half, ease: "sine.inOut", yoyo: true, repeat: 1 }, "<")
    .to(view.disc, { rotation: "-=3", duration: TREMBLE_S, ease: "sine.inOut", yoyo: true, repeat: Math.max(1, 2 * Math.round(seconds / (2 * TREMBLE_S)) - 1) }, "<") // số lẻ lần lặp → số chẵn nửa nhịp: đĩa về đúng góc
    .to(beamA, { rotation: -AIM_DEG, duration: 0.3, ease: "power2.out" })
    .to(beamB, { rotation: AIM_DEG, duration: 0.3, ease: "power2.out" }, "<");
}

/** Timeline công bố: thẻ bật ra, chữ nén giãn, trục nảy, ô thắng sáng 3 nhịp (0,8 s/nhịp, chỉ opacity). */
function revealTimeline(view: WheelView): gsap.core.Timeline {
  return gsap.timeline()
    .fromTo(view.card, { autoAlpha: 0, scale: 0.4, y: 40, rotation: -6 }, { autoAlpha: 1, scale: 1, y: 0, rotation: 0, duration: 0.75, ease: "back.out(2.4)" })
    .fromTo(view.card.firstElementChild, { scaleX: 0.75, scaleY: 1.35 }, { scaleX: 1, scaleY: 1, duration: 0.9, ease: "elastic.out(1, 0.4)" }, "<0.12")
    .fromTo(view.hub, { scale: 0.55 }, { scale: 1, duration: 0.6, ease: "back.out(3)" }, "<")
    .fromTo(view.glow, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "sine.inOut", repeat: 4, yoyo: true }, 0); // số lần lẻ → kết thúc ở trạng thái sáng
}

/** Biên đạo cho `view`; dọn sạch khi `scope` đóng. */
export function createChoreo(view: WheelView, scope: Scope, play: (cue: AudioCue) => void = () => undefined): Choreo {
  const gctx = gsap.context(() => undefined);
  const live = new Set<gsap.core.Animation>();
  scope.add(() => { live.clear(); gctx.revert(); });
  // KHÔNG dùng eventCallback("onComplete") ở đây: nó ghi đè onComplete của timeline (onDone không bao giờ chạy)
  const keep = <A extends gsap.core.Animation>(a: A): A => { live.add(a); void a.then(() => { live.delete(a); }); return a; };
  const kickTween: gsap.core.Tween = gctx.add(() => gsap.fromTo(view.pointer, { rotation: -26 }, { rotation: 0, duration: 0.24, ease: "elastic.out(1.1, 0.35)", paused: true, transformOrigin: "50% 14%" }));
  const kick = (): void => { play("tick"); if (!kickTween.isActive() || kickTween.time() > KICK_GAP_S) kickTween.restart(); };
  let idleTween: gsap.core.Tween | null = null;
  const stopIdle = (): void => { if (idleTween) { idleTween.kill(); live.delete(idleTween); } idleTween = null; };
  return {
    rotation: () => Number(gsap.getProperty(view.disc, "rotation")),
    idle() {
      stopIdle();
      const tw: gsap.core.Tween = gctx.add(() => gsap.to(view.disc, { rotation: "+=3", duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 }));
      idleTween = tw;
      live.add(tw);
    },
    stopIdle,
    spin(plan, onDone) {
      stopIdle();
      play("whoosh");
      gctx.add(() => keep(gsap.to([view.spot.beamA, view.spot.beamB], { opacity: 0, duration: 0.3, ease: "power1.out" }))); // đèn tắt khi quay (chỉ giữ lớp tối) — không hoà trộn lớp lớn suốt lượt quay
      let last = sliceAt(this.rotation(), plan.n);
      const tick = (): void => { const s = sliceAt(Number(gsap.getProperty(view.disc, "rotation")), plan.n); if (s !== last) { last = s; kick(); } };
      gctx.add(() => keep(spinTimeline(view.disc, plan, tick, onDone)));
    },
    prelude(seconds, onDone) {
      stopIdle();
      play("drumroll");
      gctx.add(() => keep(preludeTimeline(view, seconds, onDone)));
    },
    lightsOut() {
      gctx.add(() => keep(gsap.to([view.spot.dim, view.spot.beamA, view.spot.beamB], { opacity: 0, duration: 0.45, ease: "power1.inOut" })));
    },
    place(rotationDeg) { stopIdle(); gsap.set(view.disc, { rotation: rotationDeg }); },
    reveal() { gctx.add(() => keep(revealTimeline(view))); },
    pause() { kickTween.pause(); for (const a of live) a.pause(); },
    resume() { for (const a of live) a.resume(); },
  };
}
