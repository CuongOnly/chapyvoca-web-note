/**
 * @file 05-source/frontend/games/picture-match/src/scene/drag.ts
 * @purpose Kéo thẻ từ bằng Pointer Events (chuột, cảm ứng, bút): thẻ đi theo ngón tay bằng transform (không đổi layout), thả lên một ảnh → báo (từ, ảnh); di chuyển < 8 px = chạm (để click lo chọn); mọi listener thuộc scope (rule 4)
 * @exports bindDrag
 * @reuses engine-kit (Scope)
 * @standards rule 2 (không state React), rule 4 (dọn sạch), MOTION-MEDIA §9 (chỉ transform)
 * @change openspec/changes/add-picture-match
 */
import type { Scope } from "@classplay/engine-kit";

const TAP_PX = 8;

/** Đang kéo. */
interface Drag { readonly chip: HTMLElement; readonly word: number; readonly x: number; readonly y: number; moved: boolean }

/** Ảnh dưới điểm thả (bỏ qua chính thẻ đang kéo). */
function pictureAt(x: number, y: number, chip: HTMLElement): number {
  chip.style.setProperty("visibility", "hidden");
  const hit = document.elementFromPoint(x, y)?.closest<HTMLElement>(".pm-pic");
  chip.style.removeProperty("visibility");
  return hit ? Number(hit.dataset["i"]) : -1;
}

/** Gắn kéo-thả trên `root`; `onDrop(từ, ảnh)` khi thả lên ảnh; trả về hàm "vừa kéo xong?" để click bỏ qua. */
export function bindDrag(scope: Scope, root: HTMLElement, onDrop: (word: number, picture: number) => void): () => boolean {
  let drag: Drag | null = null;
  let justDragged = false;
  const end = (e: PointerEvent, drop: boolean): void => {
    const d = drag;
    drag = null;
    if (!d) return;
    d.chip.style.transform = "";
    d.chip.removeAttribute("data-dragging");
    justDragged = d.moved;
    if (drop && d.moved) { const p = pictureAt(e.clientX, e.clientY, d.chip); if (p >= 0) onDrop(d.word, p); }
  };
  scope.on(root, "pointerdown", (e) => {
    const chip = e instanceof PointerEvent && e.target instanceof Element ? e.target.closest<HTMLButtonElement>(".pm-word") : null;
    if (!chip || chip.disabled || !(e instanceof PointerEvent)) return;
    drag = { chip, word: Number(chip.dataset["i"]), x: e.clientX, y: e.clientY, moved: false };
    justDragged = false;
    chip.setPointerCapture(e.pointerId);
  });
  scope.on(root, "pointermove", (e) => {
    if (!drag || !(e instanceof PointerEvent)) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < TAP_PX) return;
    drag.moved = true;
    drag.chip.dataset["dragging"] = "";
    drag.chip.style.transform = `translate(${dx.toFixed(0)}px, ${dy.toFixed(0)}px)`;
  });
  scope.on(root, "pointerup", (e) => { if (e instanceof PointerEvent) end(e, true); });
  scope.on(root, "pointercancel", (e) => { if (e instanceof PointerEvent) end(e, false); });
  return () => { const was = justDragged; justDragged = false; return was; };
}
