/**
 * @file 05-source/frontend/app-classroom/src/features/delight/cursor.ts
 * @purpose Con trỏ sinh động (kiểu Magic UI SmoothCursor + Pointer, viết lại không thư viện): chấm + vòng theo chuột có độ trễ mượt; rê vào thẻ học tập → vòng phóng to tô màu thương hiệu ("Pointer"); vòng khung hình CHỈ chạy khi đang đuổi theo chuột rồi tự dừng; chỉ máy có chuột; con trỏ hệ thống vẫn giữ (trợ năng)
 * @exports mountCursor, CARD_SELECTOR, ease
 * @reuses engine-kit (Scope)
 * @standards PERFORMANCE §4 (transform, không vòng rAF khi đứng yên), rule 8 (chỉ gắn khi không giảm chuyển động — delight-run kiểm), rule 4
 * @change openspec/changes/add-delight-effects
 */
import type { Scope } from "@classplay/engine-kit";

/** Thẻ học tập bật chế độ "Pointer". */
export const CARD_SELECTOR = ".hm-card, .ln-corner, .ln-bento, .ln-card, .hm-game, .za-card, [data-cursor='card']";
const FOLLOW = 0.22; // phần quãng đường mỗi khung 16 ms
const SETTLE_PX = 0.4;
const FRAME_MS = 16;

/** Một bước đuổi theo (độc lập tốc độ khung hình). */
export function ease(from: number, to: number, dtMs: number): number {
  const k = 1 - Math.pow(1 - FOLLOW, dtMs / FRAME_MS);
  return from + (to - from) * k;
}

/** Phần tử con trỏ. */
function build(): { readonly dot: HTMLElement; readonly ring: HTMLElement } {
  const dot = document.createElement("div");
  dot.className = "dl-cursor-dot";
  const ring = document.createElement("div");
  ring.className = "dl-cursor-ring";
  for (const el of [dot, ring]) { el.setAttribute("aria-hidden", "true"); document.body.append(el); }
  return { dot, ring };
}

/** Gắn con trỏ; dispose `scope` = gỡ sạch. */
export function mountCursor(scope: Scope): void {
  const { dot, ring } = build();
  scope.add(() => { dot.remove(); ring.remove(); });
  const target = { x: -100, y: -100 };
  const ringPos = { x: -100, y: -100 };
  let chase: Scope | null = null;
  const place = (el: HTMLElement, x: number, y: number): void => { el.style.setProperty("transform", `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`); };
  const startChase = (): void => {
    if (chase && !chase.disposed) return;
    const c = scope.child();
    chase = c;
    c.frame((dt) => {
      ringPos.x = ease(ringPos.x, target.x, dt);
      ringPos.y = ease(ringPos.y, target.y, dt);
      place(ring, ringPos.x, ringPos.y);
      if (Math.abs(ringPos.x - target.x) < SETTLE_PX && Math.abs(ringPos.y - target.y) < SETTLE_PX) c.dispose(); // tới nơi → dừng vòng
    });
  };
  scope.on(window, "pointermove", (e) => {
    if (!(e instanceof PointerEvent) || e.pointerType !== "mouse") return;
    target.x = e.clientX;
    target.y = e.clientY;
    place(dot, target.x, target.y);
    if (document.documentElement.dataset["cursor"] !== "on") document.documentElement.dataset["cursor"] = "on"; // chỉ ghi khi đổi
    startChase();
  }, { passive: true });
  scope.on(document, "pointerover", (e) => {
    const el = e.target instanceof Element ? e.target.closest(CARD_SELECTOR) : null;
    const mode = el ? "card" : "";
    if (ring.dataset["mode"] !== mode) ring.dataset["mode"] = mode;
  }, { passive: true });
  scope.on(document.documentElement, "pointerleave", () => { delete document.documentElement.dataset["cursor"]; });
  scope.add(() => { delete document.documentElement.dataset["cursor"]; });
}
