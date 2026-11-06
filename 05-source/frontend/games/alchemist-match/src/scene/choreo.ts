/**
 * @file 05-source/frontend/games/alchemist-match/src/scene/choreo.ts
 * @purpose Biên đạo GSAP: lọ xuất hiện so le (rơi nhẹ + nảy), ghép đúng = lọ trái "bay" tới lọ phải rồi cả hai phồng lên như phản ứng giả kim và trở về; ghép sai = lắc nhẹ 2 nhịp (không nhấp nháy); mọi tween thuộc một gsap.context do scope huỷ
 * @exports Choreo, createChoreo
 * @reuses gsap (ADR-0002), engine-kit (Scope)
 * @standards rule 1 (diễn kết quả đã quyết), rule 4 (revert khi destroy), rule 8 (≤ 3 nhịp, không nhấp nháy), PERFORMANCE §4 (chỉ transform/opacity)
 * @change openspec/changes/game-alchemist-match
 */
import type { Scope } from "@classplay/engine-kit";
import { gsap } from "gsap";

/** Chuyển động của bàn chơi. */
export interface Choreo {
  enter(cards: readonly HTMLElement[]): void;
  /** Lọ trái bay tới lọ phải; dx/dy đo TRƯỚC khi ghi DOM (offset, không phụ thuộc transform đang chạy). */
  fuse(from: HTMLElement, to: HTMLElement, delta: { readonly dx: number; readonly dy: number }): void;
  /** Dọn tween của bàn cũ (gọi trước khi vẽ bàn mới): bộ nhớ không tăng theo số bàn. */
  reset(): void;
  shake(cards: readonly HTMLElement[]): void;
  pause(): void;
  resume(): void;
}

const SHAKE_PX = 7;

/** Tạo biên đạo; mọi tween dọn bằng scope. */
export function createChoreo(scope: Scope): Choreo {
  const gctx = gsap.context(() => undefined);
  const live = new Set<gsap.core.Animation>();
  scope.add(() => { live.clear(); gctx.revert(); });
  const keep = <A extends gsap.core.Animation>(a: A): A => { live.add(a); void a.then(() => { live.delete(a); }); return a; };
  return {
    enter(cards) {
      gctx.add(() => keep(gsap.from(cards, { y: -18, autoAlpha: 0, scale: 0.92, duration: 0.42, ease: "back.out(1.8)", stagger: 0.04 })));
    },
    fuse(from, to, delta) {
      gctx.add(() => keep(gsap.timeline()
        .to(from, { x: delta.dx, y: delta.dy, scale: 0.8, duration: 0.32, ease: "power2.in" })
        .to(to, { scale: 1.12, duration: 0.14, ease: "power1.out" }, ">-0.04")
        .to(from, { x: 0, y: 0, scale: 1, duration: 0.36, ease: "back.out(2)" })
        .to(to, { scale: 1, duration: 0.3, ease: "elastic.out(1, 0.5)" }, "<")));
    },
    shake(cards) {
      gctx.add(() => keep(gsap.fromTo(cards, { x: -SHAKE_PX }, { x: 0, duration: 0.38, ease: "elastic.out(1.2, 0.3)" })));
    },
    reset() { live.clear(); gctx.revert(); },
    pause() { for (const a of live) a.pause(); },
    resume() { for (const a of live) a.resume(); },
  };
}
