/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/mole-game.ts
 * @purpose Đập chuột chũi: đề = nghĩa tiếng Việt; 6 hang, mỗi nhịp một chú chuột ló lên mang một chữ Hán (thứ tự ló + chữ đã quyết định trước bằng Rng); đập đúng chú mang chữ của nghĩa → +XP, chuột bị "bonk" ⭐, sang lượt mới; đập nhầm → chuột lắc đầu (không trừ điểm); hết nhịp mà chưa đập trúng → hiện đáp án; giảm chuyển động: chuột hiện/ẩn không trượt; nhịp dừng khi tab ẩn (Kit)
 * @exports createMoleGame
 * @reuses arcade-kit (h, Kit), arcade-logic (ARCADE_XP), quiz-logic (buildMoleRounds)
 * @standards rule 1, rule 6, rule 8, MOB (hang ≥ 72 px), rule 4
 * @change openspec/changes/add-arcade-seven
 */
import { ARCADE_XP } from "./arcade-logic";
import { h, Kit, type ArcadeGame, type ArcadeOptions } from "./arcade-kit";
import { buildMoleRounds, type MoleRound } from "./quiz-logic";

const ROUNDS = 8;
const POPS = 7;
const HOLES = 6;
const UP_MS = 1500;
const GAP_MS = 250;
const NEXT_MS = 1100;

/** Một ván đập chuột chũi. */
class MoleGame implements ArcadeGame {
  private readonly kit: Kit;
  private readonly root = h("div", "za-mole");
  private readonly target = h("p", "za-quiz__prompt");
  private readonly board = h("div", "za-mole__board");
  private readonly feedback = h("p", "za-feedback");
  private readonly holes: HTMLButtonElement[] = [];
  private readonly rounds: readonly MoleRound[];
  private index = 0;
  private pop = 0;
  private correct = 0;
  private solved = false;
  private up: { readonly hole: number; readonly id: number } | null = null;

  /** Dựng 6 hang + lượt đầu. */
  constructor(container: HTMLElement, private readonly o: ArcadeOptions) {
    this.kit = new Kit(o.reduced);
    this.rounds = buildMoleRounds(o.words, ROUNDS, POPS, o.rng);
    this.feedback.setAttribute("role", "status");
    for (let i = 0; i < HOLES; i += 1) {
      const b = h("button", "za-mole__hole");
      b.type = "button";
      b.disabled = true;
      b.append(h("span", "za-mole__mole"));
      this.kit.on(b, "click", () => { this.whack(i); });
      this.holes.push(b);
    }
    this.board.append(...this.holes);
    this.root.append(this.target, this.board, this.feedback);
    container.append(this.root);
    this.round();
  }

  private round(): void {
    const r = this.rounds.at(this.index);
    if (!r) { this.o.onFinish({ correct: this.correct, total: this.rounds.length, xp: this.correct * ARCADE_XP }); return; }
    this.pop = 0;
    this.solved = false;
    this.target.textContent = r.word.meaning;
    this.feedback.textContent = this.o.t("arcade.mole.ask", { n: this.index + 1, total: this.rounds.length });
    this.next(r);
  }

  private next(r: MoleRound): void {
    this.hide();
    const w = r.pops.at(this.pop);
    if (!w || this.solved) { if (!this.solved) this.miss(r); return; }
    const hole = this.o.rng.int(HOLES);
    const el = this.holes.at(hole);
    if (!el) return;
    el.querySelector(".za-mole__mole")?.replaceChildren(document.createTextNode(w.zh));
    el.lang = "zh";
    el.dataset["len"] = String(Math.min(4, Array.from(w.zh).length)); // từ dài → chữ nhỏ lại, không tràn
    el.disabled = false;
    el.dataset["up"] = "yes";
    el.dataset["testid"] = w.id === r.word.id ? "mole-right" : "mole";
    this.up = { hole, id: w.id };
    this.pop += 1;
    this.kit.after(UP_MS, () => { if (!this.solved) { this.hide(); this.kit.after(GAP_MS, () => { this.next(r); }); } });
  }

  private hide(): void {
    for (const b of this.holes) { b.dataset["up"] = "no"; b.disabled = true; }
    this.up = null;
  }

  private whack(i: number): void {
    const r = this.rounds.at(this.index);
    const up = this.up;
    if (!r || !up || up.hole !== i || this.solved) return;
    const el = this.holes.at(i);
    if (up.id !== r.word.id) { if (el) this.kit.animate(el, [{ transform: "rotate(0)" }, { transform: "rotate(-8deg)" }, { transform: "rotate(8deg)" }, { transform: "rotate(0)" }], { duration: 320 }); this.feedback.textContent = this.o.t("arcade.mole.nope"); return; }
    this.solved = true;
    this.correct += 1;
    this.o.onAnswer?.(r.word.id, true);
    if (el) { el.dataset["bonk"] = "yes"; this.kit.after(NEXT_MS, () => { el.dataset["bonk"] = "no"; }); }
    this.feedback.textContent = this.o.t("arcade.mole.hit", { zh: r.word.zh, pinyin: r.word.pinyin });
    this.index += 1;
    this.kit.after(NEXT_MS, () => { this.round(); });
  }

  private miss(r: MoleRound): void {
    this.o.onAnswer?.(r.word.id, false);
    this.feedback.textContent = this.o.t("arcade.quiz.answer", { zh: r.word.zh, pinyin: r.word.pinyin, meaning: r.word.meaning });
    this.index += 1;
    this.kit.after(NEXT_MS + GAP_MS, () => { this.round(); });
  }

  /** Dọn sạch. */
  destroy(): void { this.kit.destroy(); this.root.remove(); }
}

/** Tạo ván đập chuột chũi. */
export function createMoleGame(container: HTMLElement, o: ArcadeOptions): ArcadeGame {
  return new MoleGame(container, o);
}
