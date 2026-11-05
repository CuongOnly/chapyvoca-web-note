/**
 * @file 05-source/frontend/games/radar-spotlight/src/scene/choreo.ts
 * @purpose Biên đạo GSAP: đèn hiện ra, nhảy qua các thẻ chậm dần (mỗi lần dừng đèn "nảy" nén giãn), vượt đà rồi khoá vào thẻ được chọn; công bố: thẻ nhấc lên + lắc, thẻ khác mờ đi, thẻ tên bật ra; mọi tween thuộc một gsap.context do scope huỷ
 * @exports Choreo, createChoreo
 * @reuses gsap (ADR-0002), engine-kit (Scope), scene/grid-view
 * @standards rule 1 (diễn tới kết quả đã có), rule 4 (revert khi destroy), rule 8 (không nhấp nháy), PERFORMANCE §4 (chỉ transform/opacity)
 * @change openspec/changes/game-radar-spotlight
 */
import type { AudioCue } from "@classplay/contracts";
import type { Scope } from "@classplay/engine-kit";
import { gsap } from "gsap";
import type { SpotView } from "./grid-view";

/** Điều khiển chuyển động. */
export interface Choreo {
  sweep(stops: readonly { readonly x: number; readonly y: number }[], durations: readonly number[], onDone: () => void): void;
  place(stop: { readonly x: number; readonly y: number }): void;
  reveal(chosen: HTMLElement, others: readonly HTMLElement[]): void;
  reset(): void;
  pause(): void;
  resume(): void;
}

/** Timeline quét: mỗi chặng sine (chặng cuối back.out = vượt đà rồi khoá), mỗi điểm dừng đèn nảy một nhịp. */
function sweepTimeline(light: HTMLElement, plan: { readonly stops: readonly { readonly x: number; readonly y: number }[]; readonly durations: readonly number[] }, onDone: () => void, play: (cue: AudioCue) => void): gsap.core.Timeline {
  const { stops, durations } = plan;
  const tl = gsap.timeline({ onComplete: onDone }).to(light, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "back.out(2)" });
  stops.forEach((p, k) => {
    const last = k === stops.length - 1;
    tl.call(() => { play(last ? "tick" : "whoosh"); })
      .to(light, { x: p.x, y: p.y, duration: durations.at(k) ?? 0.5, ease: last ? "back.out(1.7)" : "sine.inOut" })
      .fromTo(light, { scaleX: 1.14, scaleY: 0.88 }, { scaleX: 1, scaleY: 1, duration: last ? 0.6 : 0.3, ease: "elastic.out(1, 0.45)" });
  });
  return tl;
}

/** Biên đạo cho `view`; dọn sạch khi `scope` đóng. */
export function createChoreo(view: SpotView, scope: Scope, play: (cue: AudioCue) => void = () => undefined): Choreo {
  const gctx = gsap.context(() => undefined);
  const live = new Set<gsap.core.Animation>();
  scope.add(() => { live.clear(); gctx.revert(); });
  const keep = <A extends gsap.core.Animation>(a: A): A => { live.add(a); void a.then(() => { live.delete(a); }); return a; };
  return {
    sweep(stops, durations, onDone) { gctx.add(() => keep(sweepTimeline(view.light, { stops, durations }, onDone, play))); },
    place(stop) { gsap.set(view.light, { x: stop.x, y: stop.y, autoAlpha: 1, scale: 1 }); },
    reveal(chosen, others) {
      gctx.add(() => keep(gsap.timeline()
        .to(others, { autoAlpha: 0.4, duration: 0.4, ease: "power1.out" }, 0)
        .fromTo(chosen, { y: 0, scale: 1 }, { y: -10, scale: 1.14, duration: 0.55, ease: "back.out(2.6)" }, 0)
        .to(chosen, { keyframes: { rotation: [-5, 4, -2, 0] }, duration: 0.7, ease: "sine.inOut" }, "<0.1")
        .fromTo(view.result, { autoAlpha: 0, scale: 0.5, y: 30 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.7, ease: "back.out(2.4)" }, "<")));
    },
    reset() { gsap.set([...view.cards, view.result], { clearProps: "opacity,visibility,transform" }); },
    pause() { for (const a of live) a.pause(); },
    resume() { for (const a of live) a.resume(); },
  };
}
