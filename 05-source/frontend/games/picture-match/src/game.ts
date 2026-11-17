/**
 * @file 05-source/frontend/games/picture-match/src/game.ts
 * @purpose Vòng đời Ghép ảnh – từ: "Bàn mới" (hoặc Next khi bàn đã xong) → lấy câu pairs, QUYẾT ĐỊNH thứ tự từ bằng ctx.rng rồi mới vẽ; kéo từ (hoặc chạm từ → chạm ảnh) vào dưới ảnh: đúng = từ nằm dưới ảnh + pháo giấy nhỏ, sai = lắc nhẹ + "thử ảnh khác" (không trừ điểm); xong bàn = cộng điểm cho tổ đang tới lượt + pháo lớn, chuyển lượt; pháo theo cài đặt confetti + giảm chuyển động
 * @exports POINTS_PER_BOARD, createPictureGame
 * @reuses engine-kit (createScope, createConfetti), logic/state, scene/{view,drag}
 * @standards rule 1 (quyết định trước, diễn sau), rule 6 (chỉ cộng), rule 8 (giảm chuyển động), ADR-0020 (ảnh qua ctx.assets, pháo theo settings.confetti)
 * @change openspec/changes/add-picture-match
 */
import type { GameContext, GameInstance, PairsQuestion } from "@classplay/contracts";
import { createConfetti, createScope, type Scope } from "@classplay/engine-kit";
import { createBoardState, dealBoard, type Board, type BoardState, type PlaceResult } from "./logic/state";
import { bindDrag } from "./scene/drag";
import { createPictureView, type PictureView } from "./scene/view";
import "./scene/view.css";

/** Điểm cho tổ khi ghép xong một bàn. */
export const POINTS_PER_BOARD = 10;
const KEYS = new Set([" ", "Enter", "PageDown", "ArrowRight"]);
const SMALL_AT = [0.5, 0.35] as const;
const BIG_AT = [0.5, 0.25] as const;
const SHAKE_MS = 450;

/** Một bàn đang chơi. */
interface Round { readonly q: PairsQuestion; readonly board: Board; readonly state: BoardState }

/** Phím tự do (không trong ô nhập/nút). */
const isFreeKey = (e: KeyboardEvent): boolean => KEYS.has(e.key) && !(e.target instanceof Element && e.target.closest("input, textarea, select, button, [contenteditable]"));

/** Bộ điều khiển ván chơi. */
class Rounds {
  private round: Round | null = null;
  private done = false;
  private turn: number;

  /** Tạo bộ điều khiển; lượt tổ đầu quyết định một lần bằng ctx.rng. */
  constructor(private readonly ctx: GameContext, private readonly view: PictureView, private readonly scope: Scope, private readonly burst: (at: readonly [number, number]) => void) {
    this.turn = ctx.teams.length > 0 ? ctx.rng.int(ctx.teams.length) : -1;
  }

  /** Đang giữa một bàn chưa xong? */
  busy(): boolean { return this.round !== null && !this.done; }

  /** Bàn mới: lấy câu + xáo trước, vẽ sau. */
  newRound(): void {
    const q = this.ctx.questions.next({ kinds: ["pairs"] });
    if (q?.kind !== "pairs") { this.view.showEmpty(this.t("empty")); return; }
    const board = dealBoard(q, this.ctx.rng);
    this.round = { q, board, state: createBoardState(board) };
    this.done = false;
    this.view.render(board, q.prompt.text);
    const team = this.ctx.teams.at(this.turn);
    this.view.setTurn(team ? this.t("turn", { team: team.name }) : this.t("practice"));
    this.view.setStatus(this.t("hint"));
    this.ctx.emit({ type: "question.shown", questionId: q.id });
  }

  /** Chạm một thẻ từ: chọn / bỏ chọn. */
  tapWord(i: number): void {
    const r = this.round;
    if (!r || this.done) return;
    const prev = r.state.selected();
    r.state.select(i);
    if (prev >= 0) this.view.markWord(prev, "idle");
    if (r.state.selected() >= 0) this.view.markWord(r.state.selected(), "selected");
    this.ctx.audio.play("ui-tap");
  }

  /** Chạm một ảnh khi đã chọn từ. */
  tapPicture(p: number): void {
    const w = this.round?.state.selected() ?? -1;
    if (w >= 0) this.place(w, p);
  }

  /** Đặt từ vào ảnh (kéo-thả hoặc chạm). */
  place(w: number, p: number): void {
    const r = this.round;
    if (!r || this.done) return;
    this.show(r, r.state.place(w, p));
  }

  private t(k: string, p?: Readonly<Record<string, string | number>>): string { return this.ctx.i18n.t("game.pictureMatch." + k, p); }
  private calm(): boolean { return this.ctx.theme.reducedMotion || this.ctx.quality.tier === "low"; }

  private show(r: Round, res: PlaceResult): void {
    if (res.kind === "ignored") return;
    if (res.kind === "miss") {
      this.view.markWord(res.word, "miss");
      this.view.setStatus(this.t("tryAgain"));
      this.ctx.audio.play("incorrect");
      this.scope.timeout(() => { if (!r.state.isPlaced(res.word)) this.view.markWord(res.word, "idle"); }, SHAKE_MS);
      return;
    }
    this.view.placeWord(res.word, res.picture);
    this.ctx.audio.play("correct");
    const placed = r.board.words.filter((_, k) => r.state.isPlaced(k)).length;
    this.view.setStatus(this.t("progress", { done: placed, total: r.board.words.length }));
    if (res.done) { this.finish(r); return; }
    if (!this.calm()) this.burst(SMALL_AT);
  }

  /** Xong bàn: cộng điểm tổ (chỉ dương), pháo lớn, chuyển lượt. */
  private finish(r: Round): void {
    this.done = true;
    const team = this.ctx.teams.at(this.turn);
    if (team) this.ctx.scores.award({ teamId: team.id, questionId: r.q.id, verdict: "correct", points: POINTS_PER_BOARD, role: "primary" });
    this.view.setStatus(team ? this.t("done", { points: POINTS_PER_BOARD, team: team.name }) : this.t("donePractice"));
    this.ctx.audio.play("celebrate");
    if (!this.calm()) this.burst(BIG_AT);
    if (this.ctx.teams.length > 0) this.turn = (this.turn + 1) % this.ctx.teams.length;
  }
}

/** Nối sự kiện (một listener ở gốc — thay bàn không bỏ lại listener). */
function bind(scope: Scope, view: PictureView, rounds: Rounds): void {
  const wasDrag = bindDrag(scope, view.root, (w, p) => { rounds.place(w, p); });
  scope.on(view.root, "click", (e) => {
    if (wasDrag() || !(e.target instanceof Element)) return; // vừa kéo-thả: không tính là chạm
    const word = e.target.closest<HTMLElement>(".pm-word");
    if (word) { rounds.tapWord(Number(word.dataset["i"])); return; }
    const pic = e.target.closest<HTMLElement>(".pm-pic");
    if (pic) rounds.tapPicture(Number(pic.dataset["i"]));
  });
  scope.on(view.newRound, "click", () => { rounds.newRound(); });
  scope.on(window, "keydown", (e) => {
    if (!(e instanceof KeyboardEvent) || !isFreeKey(e) || rounds.busy()) return; // Next = bàn mới khi bàn đã xong
    e.preventDefault();
    rounds.newRound();
  });
}

/** Tạo game trong ctx.container. */
export function createPictureGame(ctx: GameContext): GameInstance {
  const scope = createScope({ parent: ctx.signal });
  const view = createPictureView(ctx.container, (k, p) => ctx.i18n.t(k, p), ctx.assets);
  scope.add(() => { view.root.remove(); });
  const confetti = createConfetti(view.canvas, scope, { rng: ctx.rng, quality: ctx.quality });
  const rounds = new Rounds(ctx, view, scope, (at) => { if (ctx.settings["confetti"] !== false) confetti.burst(...at); }); // cài đặt pháo hoa (ADR-0020)
  bind(scope, view, rounds);
  return {
    start() { rounds.newRound(); ctx.emit({ type: "game.ready" }); return Promise.resolve(); },
    pause: () => { confetti.setPaused(true); },
    resume: () => { confetti.setPaused(false); },
    destroy: () => { scope.dispose(); },
  };
}
