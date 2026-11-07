/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/pinyin-game.ts
 * @purpose Trò "Xếp chữ Pinyin": hiện từ (chữ Hán + nghĩa), chạm các chip âm tiết theo đúng thứ tự (chạm ô đã xếp để gỡ); đủ âm tiết → chấm: đúng → +5 XP, chưa đúng → hiện thứ tự đúng (không trừ); 8 vòng
 * @exports createPinyinGame, PINYIN_ROUNDS
 * @reuses arcade-logic (buildPinyinRounds, ARCADE_XP, PinyinRound), arcade-kit
 * @standards rule 1, rule 4, rule 6, rule 8 (✓/gợi ý bằng chữ), MOB (chip ≥ 48 px)
 * @change openspec/changes/zh-games
 */
import { ARCADE_XP, buildPinyinRounds, type PinyinRound } from "./arcade-logic";
import { h, Kit, type ArcadeGame, type ArcadeOptions } from "./arcade-kit";

/** Số vòng mỗi ván. */
export const PINYIN_ROUNDS = 8;
const NEXT_MS = 1400;

/** Một ván xếp pinyin. */
class PinyinGame implements ArcadeGame {
  private readonly kit: Kit;
  private readonly root = h("div", "za-pinyin");
  private readonly word = h("p", "za-prompt");
  private readonly meaning = h("p", "za-meaning");
  private readonly slots = h("div", "za-slots");
  private readonly chips = h("div", "za-chips");
  private readonly feedback = h("p", "za-feedback");
  private readonly rounds: readonly PinyinRound[];
  private index = 0;
  private correct = 0;
  private picked: number[] = [];

  /** Dựng vòng đầu. */
  constructor(container: HTMLElement, private readonly o: ArcadeOptions) {
    this.kit = new Kit(o.reduced);
    this.rounds = buildPinyinRounds(o.words, PINYIN_ROUNDS, o.rng);
    this.word.lang = "zh";
    this.feedback.setAttribute("role", "status");
    this.root.append(this.word, this.meaning, this.slots, this.chips, this.feedback);
    container.append(this.root);
    this.show();
  }

  private get round(): PinyinRound | undefined { return this.rounds.at(this.index); }

  private show(): void {
    const r = this.round;
    if (!r) { this.o.onFinish({ correct: this.correct, total: this.rounds.length, xp: this.correct * ARCADE_XP }); return; }
    this.picked = [];
    this.word.textContent = r.word.zh;
    this.meaning.textContent = r.word.meaning;
    this.feedback.textContent = this.o.t("arcade.pinyin.round", { n: this.index + 1, total: this.rounds.length });
    this.o.speak(r.word.zh);
    this.render();
  }

  private render(): void {
    const r = this.round;
    if (!r) return;
    this.slots.replaceChildren(...r.syllables.map((_, i) => this.slotEl(i, r)));
    this.chips.replaceChildren(...r.chips.map((c, i) => this.chipEl(c, i)));
  }

  private slotEl(i: number, r: PinyinRound): HTMLButtonElement {
    const at = this.picked.at(i);
    const b = h("button", at === undefined ? "za-slot" : "za-slot is-filled", at === undefined ? "" : r.chips.at(at));
    b.type = "button";
    b.disabled = at === undefined;
    this.kit.on(b, "click", () => { this.picked = this.picked.slice(0, i); this.render(); });
    return b;
  }

  private chipEl(text: string, i: number): HTMLButtonElement {
    const b = h("button", "za-chip", text);
    b.type = "button";
    b.disabled = this.picked.includes(i);
    b.dataset["testid"] = "pinyin-chip";
    this.kit.on(b, "click", () => { this.pick(i); });
    return b;
  }

  private pick(i: number): void {
    const r = this.round;
    if (!r || this.picked.includes(i)) return;
    this.picked = [...this.picked, i];
    this.render();
    if (this.picked.length === r.syllables.length) this.check(r);
  }

  private check(r: PinyinRound): void {
    const guess = this.picked.map((i) => r.chips.at(i) ?? "");
    const ok = guess.join(" ") === r.syllables.join(" ");
    if (ok) this.correct += 1;
    this.o.onAnswer?.(r.word.id, ok);
    this.chips.querySelectorAll("button").forEach((b) => { b.toggleAttribute("disabled", true); });
    this.feedback.textContent = ok ? this.o.t("arcade.pinyin.right") : this.o.t("arcade.pinyin.answer", { text: r.syllables.join(" ") });
    this.kit.animate(this.slots, ok ? [{ transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }] : [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 360 });
    this.index += 1;
    this.kit.after(NEXT_MS, () => { this.show(); });
  }

  /** Dọn sạch. */
  destroy(): void { this.kit.destroy(); this.root.remove(); }
}

/** Tạo ván xếp pinyin trong `container`. */
export function createPinyinGame(container: HTMLElement, o: ArcadeOptions): ArcadeGame {
  return new PinyinGame(container, o);
}
