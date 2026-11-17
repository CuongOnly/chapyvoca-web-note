/**
 * @file 05-source/frontend/games/radar-spotlight/src/game.ts
 * @purpose Vòng đời Đèn pha: bấm "Bật đèn!" → ctx.selection.draw() (đã ghi sự kiện) → MỚI quét tới thẻ đó → thẻ nhấc lên, tên + pháo giấy; reduced/quiet = hiện ngay
 * @exports createSpotlightGame
 * @reuses engine-kit (createScope, createConfetti), logic/path, scene/{grid-view,choreo}
 * @standards rule 1, rule 2, rule 4, rule 8, UX-01/UX-03 (một thao tác; bút trình chiếu)
 * @change openspec/changes/game-radar-spotlight
 */
import type { GameContext, GameInstance, StudentPublic } from "@classplay/contracts";
import { createConfetti, createScope, type Scope } from "@classplay/engine-kit";
import { hopDurations, sweepPath } from "./logic/path";
import { createChoreo } from "./scene/choreo";
import { createSpotView, type CardInfo, type SpotView } from "./scene/grid-view";
import "./scene/spotlight.css";

const KEYS = new Set([" ", "Enter", "PageDown", "ArrowRight"]);
const MIN_HOPS = 4;
const EXTRA_HOPS = 4;
const CONFETTI_AT = [0.2, 0.2] as const; // gần thẻ kết quả trên thanh trên

/** Thời gian quét (giây): nhỏ tuổi hồi hộp lâu hơn, "calm" ngắn. */
function sweepSeconds(theme: GameContext["theme"]): number {
  if (theme.intensity === "calm") return 2.6;
  if (theme.gradeBand === "preschool" || theme.gradeBand === "g1-2") return 4.4;
  return theme.gradeBand === "g10-11" ? 3.2 : 3.8;
}

/** Thẻ của một học sinh (tên gọi + tổ). */
function infoOf(ctx: GameContext, s: StudentPublic): CardInfo {
  const team = ctx.teams.find((t) => t.id === s.teamId);
  return team ? { name: s.displayName, team: { name: team.name, colorToken: team.colorToken } } : { name: s.displayName };
}

/** Phím tự do (không trong ô nhập/nút). */
const isFreeKey = (e: KeyboardEvent): boolean => KEYS.has(e.key) && !(e.target instanceof Element && e.target.closest("input, textarea, select, button, [contenteditable]"));

/** Nút + phím; listener thuộc scope. */
function bindControls(scope: Scope, button: HTMLButtonElement, go: () => void): void {
  scope.on(button, "click", go);
  scope.on(window, "keydown", (e) => { if (e instanceof KeyboardEvent && isFreeKey(e)) { e.preventDefault(); go(); } });
}

/** Bước QUYẾT ĐỊNH (trước mọi chuyển động). */
function decide(ctx: GameContext): number {
  if (ctx.students.length === 0) return -1;
  const drawn = ctx.selection.draw({ mode: "balanced" }).at(0);
  const i = drawn ? ctx.students.findIndex((s) => s.id === drawn.studentId) : -1;
  if (i < 0) ctx.emit({ type: "game.error", code: "spotlight.no_student", recoverable: true });
  return i;
}

/** Lưới đổi kích thước (thanh chấm hiện ra, xoay máy) → đặt lại đèn lên thẻ đã chọn (toạ độ đèn là pixel). */
function keepLightOnChosen(scope: Scope, view: SpotView, chosen: () => number, place: (i: number) => void): void {
  if (typeof ResizeObserver === "undefined") return;
  const ro = new ResizeObserver(() => { const i = chosen(); if (i >= 0) place(i); });
  ro.observe(view.grid);
  scope.add(() => { ro.disconnect(); });
}

/** Tạo game trong ctx.container. */
export function createSpotlightGame(ctx: GameContext): GameInstance {
  const scope = createScope({ parent: ctx.signal });
  const view = createSpotView(ctx.container, (k, p) => ctx.i18n.t(k, p), ctx.students.map((s) => infoOf(ctx, s)));
  scope.add(() => { view.root.remove(); });
  const motion = createChoreo(view, scope, (cue) => { ctx.audio.play(cue); });
  const confetti = createConfetti(view.canvas, scope, { rng: ctx.rng, quality: ctx.quality });
  let busy = false;
  let chosen = -1;
  keepLightOnChosen(scope, view, () => (busy ? -1 : chosen), (i) => { motion.place(view.centerOf(i)); });
  const finish = (i: number, s: StudentPublic, reduced: boolean): void => {
    busy = false;
    view.finish(i, infoOf(ctx, s));
    ctx.audio.play("celebrate"); const card = view.cards.at(i);
    if (reduced || !card) return;
    motion.reveal(card, view.cards.filter((_, k) => k !== i));
    if (ctx.settings["confetti"] !== false) confetti.burst(...CONFETTI_AT); // cài đặt pháo hoa (ADR-0020)
  };
  const go = (): void => {
    if (busy || scope.disposed) return;
    const i = decide(ctx);
    const s = ctx.students.at(i);
    if (i < 0 || !s) return;
    busy = true;
    chosen = i;
    motion.reset();
    view.beginSweep();
    const reduced = ctx.theme.reducedMotion;
    view.root.setAttribute("data-reduced", String(reduced));
    if (reduced) { motion.place(view.centerOf(i)); finish(i, s, true); return; }
    const path = sweepPath(ctx.students.length, i, ctx.rng, MIN_HOPS + ctx.rng.int(EXTRA_HOPS));
    motion.sweep(path.map((k) => view.centerOf(k)), hopDurations(path.length, sweepSeconds(ctx.theme)), () => { finish(i, s, false); });
  };
  bindControls(scope, view.go, go);
  return {
    start() { ctx.emit({ type: "game.ready" }); return Promise.resolve(); },
    pause: () => { motion.pause(); confetti.setPaused(true); },
    resume: () => { motion.resume(); confetti.setPaused(false); },
    destroy: () => { scope.dispose(); },
  };
}
