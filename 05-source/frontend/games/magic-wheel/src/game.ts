/**
 * @file 05-source/frontend/games/magic-wheel/src/game.ts
 * @purpose Vòng đời Vòng quay: bấm Quay → ctx.selection.draw() (đã ghi sự kiện) → mở màn hồi hộp (đèn quét, trống) → MỚI quay tới ô đó → hiện tên + pháo giấy; reduced/quiet = hiện ngay
 * @exports createWheelGame
 * @reuses engine-kit (createScope, createConfetti), logic/wheel-math, scene/{wheel-view,choreo}
 * @standards rule 1 (quyết định trước, diễn sau), rule 2 (module mệnh lệnh), rule 4 (destroy giải phóng hết), rule 8 (reduced motion), UX-01 (một thao tác/lượt; bút trình chiếu)
 * @change openspec/changes/game-magic-wheel
 */
import type { GameContext, GameInstance, StudentPublic } from "@classplay/contracts";
import { createConfetti, createScope, type Scope } from "@classplay/engine-kit";
import { landingRotation, pickSlices, settleOvershoot } from "./logic/wheel-math";
import { createChoreo } from "./scene/choreo";
import { createWheelView, type ResultInfo } from "./scene/wheel-view";
import "./scene/wheel.css";

const MAX_SLICES = 12;
const SPIN_KEYS = new Set([" ", "Enter", "PageDown", "ArrowRight"]);
const MIN_TURNS = 5;
const EXTRA_TURNS = 3;
/** Vị trí pháo giấy (tỉ lệ khung): ngay trên thẻ tên ở cột phải. */
const CONFETTI_AT = [0.74, 0.38] as const;

/** Thời gian quay (giây) theo khối lớp/cường độ: nhỏ tuổi hồi hộp lâu hơn, "calm" ngắn gọn. */
function spinSeconds(theme: GameContext["theme"]): number {
  if (theme.intensity === "calm") return 3;
  if (theme.gradeBand === "preschool" || theme.gradeBand === "g1-2") return 4.6;
  return theme.gradeBand === "g10-11" ? 3.4 : 4.2;
}

/** Mở màn hồi hộp (giây): nhỏ tuổi lâu hơn; "calm" không mở màn. */
function preludeSeconds(theme: GameContext["theme"]): number {
  if (theme.intensity === "calm") return 0;
  if (theme.gradeBand === "preschool" || theme.gradeBand === "g1-2") return 1.8;
  return theme.gradeBand === "g10-11" ? 1 : 1.4;
}

/** Thẻ kết quả cho học sinh (tên gọi + tổ nếu có). */
function resultOf(ctx: GameContext, s: StudentPublic): ResultInfo {
  const team = ctx.teams.find((t) => t.id === s.teamId);
  return team ? { name: s.displayName, team: { name: team.name, colorToken: team.colorToken } } : { name: s.displayName };
}

/** Phím không thuộc ô nhập/nút (nút tự xử lý Space/Enter). */
const isFreeKey = (e: KeyboardEvent): boolean =>
  SPIN_KEYS.has(e.key) && !(e.target instanceof Element && e.target.closest("input, textarea, select, button, [contenteditable]"));

/** Bước QUYẾT ĐỊNH (trước mọi chuyển động): draw đã ghi nhật ký → ô hiển thị chứa bạn được chọn. */
function decide(ctx: GameContext): { readonly slices: readonly StudentPublic[]; readonly index: number; readonly student: StudentPublic } | null {
  if (ctx.students.length === 0) return null;
  const drawn = ctx.selection.draw({ mode: "balanced" }).at(0);
  const chosen = drawn ? ctx.students.findIndex((s) => s.id === drawn.studentId) : -1;
  if (chosen < 0) { ctx.emit({ type: "game.error", code: "wheel.no_student", recoverable: true }); return null; }
  const { slices, index } = pickSlices(ctx.students, chosen, MAX_SLICES, ctx.rng);
  const student = slices.at(index);
  return student ? { slices, index, student } : null;
}

/** Đọc reducedMotion (getter sống: quiet ∥ OS) và ghi lên root để CSS theo kịp. */
function syncReduced(ctx: GameContext, root: HTMLElement): boolean {
  const reduced = ctx.theme.reducedMotion;
  root.setAttribute("data-reduced", String(reduced));
  return reduced;
}

/** Nút Quay + phím (Space/Enter/PageDown/→ từ bút trình chiếu); mọi listener thuộc scope. */
function bindControls(scope: Scope, button: HTMLButtonElement, spin: () => void): void {
  scope.on(button, "click", spin);
  scope.on(window, "keydown", (e) => { if (e instanceof KeyboardEvent && isFreeKey(e)) { e.preventDefault(); spin(); } });
}

/** Tạo game trong ctx.container. */
export function createWheelGame(ctx: GameContext): GameInstance {
  const scope = createScope({ parent: ctx.signal });
  const view = createWheelView(ctx.container, (k, p) => ctx.i18n.t(k, p), ctx.students.slice(0, MAX_SLICES).map((s) => s.displayName));
  scope.add(() => { view.root.remove(); });
  const motion = createChoreo(view, scope, (cue) => { ctx.audio.play(cue); });
  const confetti = createConfetti(view.canvas, scope, { rng: ctx.rng, quality: ctx.quality });
  let busy = false;
  const finish = (s: StudentPublic, win: { readonly index: number; readonly n: number; readonly rotation: number }, reduced: boolean): void => {
    busy = false;
    view.finish(win, resultOf(ctx, s));
    ctx.audio.play("celebrate"); // âm thanh kèm hình (thẻ tên + ô sáng) — yên tĩnh thì host tắt tiếng
    if (!reduced) { motion.reveal(); if (ctx.settings["confetti"] !== false) confetti.burst(...CONFETTI_AT); } // cài đặt pháo hoa (ADR-0020)
  };
  const spin = (): void => {
    if (busy || scope.disposed) return;
    const decided = decide(ctx);
    if (!decided) return;
    const { slices, index, student } = decided;
    if (ctx.students.length > MAX_SLICES) view.setSlices(slices.map((s) => s.displayName));
    busy = true;
    view.beginSpin();
    const reduced = syncReduced(ctx, view.root);
    const to = landingRotation(motion.rotation(), index, slices.length, { turns: MIN_TURNS + ctx.rng.int(EXTRA_TURNS), jitter: ctx.rng.next() });
    const win = { index, n: slices.length, rotation: to };
    if (reduced) { motion.place(to); finish(student, win, true); return; }
    const go = (): void => { motion.spin({ to, overshoot: settleOvershoot(slices.length), durationS: spinSeconds(ctx.theme), n: slices.length }, () => { motion.lightsOut(); finish(student, win, false); }); };
    const suspense = ctx.quality.tier === "low" ? 0 : preludeSeconds(ctx.theme); // máy yếu: bỏ đèn (lớp blend lớn)
    if (suspense > 0) motion.prelude(suspense, go); else go(); // quyết định đã xong ở trên — mở màn chỉ là diễn
  };
  bindControls(scope, view.spin, spin);
  const idleIfAllowed = (): void => { if (!busy && !syncReduced(ctx, view.root) && ctx.quality.tier !== "low") motion.idle(); else motion.stopIdle(); };
  scope.add(ctx.quality.onChange(idleIfAllowed));
  return {
    start() { idleIfAllowed(); ctx.emit({ type: "game.ready" }); return Promise.resolve(); },
    pause: () => { view.root.dataset["paused"] = ""; motion.pause(); confetti.setPaused(true); },
    resume: () => { delete view.root.dataset["paused"]; motion.resume(); confetti.setPaused(false); },
    destroy: () => { scope.dispose(); },
  };
}
