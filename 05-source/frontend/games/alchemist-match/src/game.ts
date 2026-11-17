/**
 * @file 05-source/frontend/games/alchemist-match/src/game.ts
 * @purpose Vòng đời Ghép cặp giả kim: "Bàn mới" (hoặc Next trên bút trình chiếu khi bàn đã xong) → lấy câu pairs, QUYẾT ĐỊNH thứ tự vế phải bằng ctx.rng, rồi mới vẽ; chạm trái → chạm phải; đúng = hoà lọ, sai = lắc nhẹ (không trừ điểm); xong bàn = cộng điểm cho tổ đang tới lượt, pháo giấy, chuyển lượt tổ
 * @exports POINTS_PER_BOARD, createMatchGame
 * @reuses engine-kit (createScope, createConfetti), logic/board, scene/{board-view,choreo}
 * @standards rule 1, rule 2 (không React trong vòng chơi), rule 4 (scope dọn hết), rule 6 (chỉ cộng), rule 8, UX-01/UX-03
 * @change openspec/changes/game-alchemist-match
 */
import type { GameContext, GameInstance, PairsQuestion } from "@classplay/contracts";
import { createConfetti, createScope, type Scope } from "@classplay/engine-kit";
import { createMatchState, dealBoard, type Board, type MatchResult, type MatchState } from "./logic/board";
import { createChoreo, type Choreo } from "./scene/choreo";
import { createMatchView, type MatchView } from "./scene/board-view";
import "./scene/match.css";

/** Điểm cho tổ khi ghép xong một bàn. */
export const POINTS_PER_BOARD = 10;
const KEYS = new Set([" ", "Enter", "PageDown", "ArrowRight"]);
const CONFETTI_AT = [0.5, 0.3] as const;

/** Một bàn đang chơi. */
interface Round { readonly q: PairsQuestion; readonly board: Board; readonly state: MatchState }

/** Vị trí bố cục so với gốc .am (offset: bỏ qua transform đang chạy, không cần đo hình chữ nhật). */
function offsetIn(el: HTMLElement): { readonly x: number; readonly y: number } {
  let x = 0;
  let y = 0;
  for (let n: HTMLElement | null = el; n && !n.classList.contains("am"); n = n.offsetParent instanceof HTMLElement ? n.offsetParent : null) { x += n.offsetLeft; y += n.offsetTop; }
  return { x, y };
}

/** Phím tự do (không trong ô nhập/nút). */
const isFreeKey = (e: KeyboardEvent): boolean => KEYS.has(e.key) && !(e.target instanceof Element && e.target.closest("input, textarea, select, button, [contenteditable]"));

/** Bộ điều khiển ván chơi: lượt tổ bắt đầu ngẫu nhiên (quyết định một lần bằng ctx.rng). */
class Rounds {
  private round: Round | null = null;
  private done = false;
  private turn: number;

  /** Tạo bộ điều khiển. */
  constructor(private readonly ctx: GameContext, private readonly view: MatchView, private readonly motion: Choreo, private readonly burst: () => void) {
    this.turn = ctx.teams.length > 0 ? ctx.rng.int(ctx.teams.length) : -1;
  }

  /** Đang giữa một bàn chưa xong? */
  busy(): boolean { return this.round !== null && !this.done; }

  /** Bàn mới: QUYẾT ĐỊNH (lấy câu + xáo) trước, vẽ sau. */
  newRound(): void {
    const q = this.ctx.questions.next({ kinds: ["pairs"] });
    if (q?.kind !== "pairs") { this.view.showEmpty(this.t("empty")); return; }
    const board = dealBoard(q, this.ctx.rng);
    this.round = { q, board, state: createMatchState(board) };
    this.done = false;
    this.motion.reset();
    this.view.render(board, q.prompt);
    const team = this.ctx.teams.at(this.turn);
    this.view.setTurn(team ? this.t("turn", { team: team.name }) : this.t("practice"));
    this.view.setStatus(this.t("hint"));
    this.ctx.emit({ type: "question.shown", questionId: q.id });
    if (!this.calm()) this.motion.enter([...this.view.left, ...this.view.right]);
  }

  /** Chạm một lọ. */
  tap(side: string, i: number): void {
    const r = this.round;
    if (!r || this.done) return;
    if (side === "left") { this.tapLeft(r, i); return; }
    const res = r.state.tryRight(i);
    if (res.kind === "miss") this.onMiss(res.left, res.right);
    else if (res.kind === "match") this.onMatch(r, res);
  }

  private t(k: string, p?: Readonly<Record<string, string | number>>): string { return this.ctx.i18n.t("game.alchemistMatch." + k, p); }
  private calm(): boolean { return this.ctx.theme.reducedMotion || this.ctx.quality.tier === "low"; } // máy yếu: không choreo (PERF §8)

  private tapLeft(r: Round, i: number): void {
    const prev = r.state.selected();
    r.state.selectLeft(i);
    if (prev >= 0) this.view.mark("left", prev, "idle");
    if (r.state.selected() >= 0) this.view.mark("left", r.state.selected(), "selected");
    this.ctx.audio.play("ui-tap");
  }

  private onMiss(left: number, right: number): void {
    this.view.mark("left", left, "idle");
    this.view.setStatus(this.t("tryAgain"));
    this.ctx.audio.play("incorrect");
    const a = this.view.left.at(left);
    const b = this.view.right.at(right);
    if (a && b && !this.calm()) this.motion.shake([a, b]);
  }

  private onMatch(r: Round, res: Extract<MatchResult, { kind: "match" }>): void {
    const a = this.view.left.at(res.left);
    const b = this.view.right.at(res.right);
    const delta = a && b ? { dx: offsetIn(b).x - offsetIn(a).x, dy: offsetIn(b).y - offsetIn(a).y } : null; // đọc trước khi ghi DOM
    this.view.mark("left", res.left, "matched");
    this.view.mark("right", res.right, "matched");
    this.ctx.audio.play("correct");
    this.view.setStatus(this.t("progress", { done: r.board.left.filter((_, k) => r.state.isMatched("left", k)).length, total: r.board.left.length }));
    if (a && b && delta && !this.calm()) this.motion.fuse(a, b, delta);
    if (res.done) this.finish(r);
  }

  /** Xong bàn: cộng điểm tổ (chỉ dương), pháo giấy, chuyển lượt. */
  private finish(r: Round): void {
    this.done = true;
    const team = this.ctx.teams.at(this.turn);
    if (team) this.ctx.scores.award({ teamId: team.id, questionId: r.q.id, verdict: "correct", points: POINTS_PER_BOARD, role: "primary" });
    this.view.setStatus(team ? this.t("done", { points: POINTS_PER_BOARD, team: team.name }) : this.t("donePractice"));
    this.ctx.audio.play("celebrate");
    if (!this.calm()) this.burst();
    if (this.ctx.teams.length > 0) this.turn = (this.turn + 1) % this.ctx.teams.length;
  }
}

/** Một listener ở gốc (event delegation: thay bàn không bỏ lại listener). */
function bind(scope: Scope, view: MatchView, rounds: Rounds): void {
  scope.on(view.root, "click", (e) => {
    const btn = e.target instanceof Element ? e.target.closest<HTMLElement>(".am-flask") : null;
    if (btn) rounds.tap(btn.dataset["side"] ?? "", Number(btn.dataset["i"]));
  });
  scope.on(view.newRound, "click", () => { rounds.newRound(); });
  scope.on(window, "keydown", (e) => {
    if (!(e instanceof KeyboardEvent) || !isFreeKey(e) || rounds.busy()) return; // Next = bàn mới chỉ khi bàn đã xong
    e.preventDefault();
    rounds.newRound();
  });
}

/** Tạo game trong ctx.container. */
export function createMatchGame(ctx: GameContext): GameInstance {
  const scope = createScope({ parent: ctx.signal });
  const view = createMatchView(ctx.container, (k, params) => ctx.i18n.t(k, params));
  scope.add(() => { view.root.remove(); });
  const confetti = createConfetti(view.canvas, scope, { rng: ctx.rng, quality: ctx.quality });
  const motion = createChoreo(scope);
  const rounds = new Rounds(ctx, view, motion, () => { if (ctx.settings["confetti"] !== false) confetti.burst(...CONFETTI_AT); }); // cài đặt pháo hoa (ADR-0020)
  bind(scope, view, rounds);
  return {
    start() { rounds.newRound(); ctx.emit({ type: "game.ready" }); return Promise.resolve(); },
    pause: () => { motion.pause(); confetti.setPaused(true); },
    resume: () => { motion.resume(); confetti.setPaused(false); },
    destroy: () => { scope.dispose(); },
  };
}
