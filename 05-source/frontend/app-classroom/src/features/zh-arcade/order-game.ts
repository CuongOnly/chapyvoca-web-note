/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/order-game.ts
 * @purpose Xếp chữ thành từ: đề = nghĩa + pinyin; các chữ Hán của từ bị xáo thành thẻ; chạm theo đúng thứ tự → thẻ bay vào ô; đủ chữ → kiểm: đúng = +XP + đọc từ, sai = hiện thứ tự đúng (không trừ); mỗi vòng ghi tiến độ từ; dọn sạch qua Kit
 * @exports createOrderGame
 * @reuses arcade-kit (h, Kit), arcade-logic (ARCADE_XP), quiz-logic (buildOrderRounds)
 * @standards rule 1, rule 6, rule 8, MOB (thẻ ≥ 56 px), rule 4
 * @change openspec/changes/add-arcade-seven
 */
import { ARCADE_XP } from "./arcade-logic";
import { h, Kit, type ArcadeGame, type ArcadeOptions } from "./arcade-kit";
import { buildOrderRounds, type OrderRound } from "./quiz-logic";

const ROUNDS = 8;
const NEXT_MS = 1400;

/** Một ván xếp chữ. */
class OrderGame implements ArcadeGame {
  private readonly kit: Kit;
  private readonly root = h("div", "za-order");
  private readonly prompt = h("p", "za-quiz__prompt");
  private readonly hint = h("p", "za-quiz__hint");
  private readonly slots = h("div", "za-slots");
  private readonly chips = h("div", "za-chips");
  private readonly feedback = h("p", "za-feedback");
  private readonly rounds: readonly OrderRound[];
  private index = 0;
  private correct = 0;
  private picked: number[] = [];

  /** Dựng vòng đầu. */
  constructor(container: HTMLElement, private readonly o: ArcadeOptions) {
    this.kit = new Kit(o.reduced);
    this.rounds = buildOrderRounds(o.words, ROUNDS, o.rng);
    this.feedback.setAttribute("role", "status");
    this.root.append(this.prompt, this.hint, this.slots, this.chips, this.feedback);
    container.append(this.root);
    this.show();
  }

  private show(): void {
    const r = this.rounds.at(this.index);
    if (!r) { this.o.onFinish({ correct: this.correct, total: this.rounds.length, xp: this.correct * ARCADE_XP }); return; }
    this.picked = [];
    this.prompt.textContent = r.word.meaning;
    this.hint.textContent = r.word.pinyin;
    this.feedback.textContent = this.o.t("arcade.order.ask", { n: this.index + 1, total: this.rounds.length });
    this.slots.replaceChildren(...r.chars.map(() => h("span", "za-slot")));
    this.chips.replaceChildren(...r.chips.map((c, i) => this.chip(c, i, r)));
  }

  private chip(c: string, i: number, r: OrderRound): HTMLButtonElement {
    const b = h("button", "za-chip za-chip--zh", c);
    b.type = "button";
    b.lang = "zh";
    b.dataset["testid"] = "order-chip";
    this.kit.on(b, "click", () => { this.pick(i, b, r); });
    return b;
  }

  private pick(i: number, b: HTMLButtonElement, r: OrderRound): void {
    if (this.picked.includes(i) || this.picked.length >= r.chars.length) return;
    this.picked.push(i);
    b.toggleAttribute("disabled", true);
    const slot = this.slots.children.item(this.picked.length - 1);
    if (slot) { slot.textContent = r.chips.at(i) ?? ""; slot.setAttribute("lang", "zh"); this.kit.animate(slot, [{ transform: "scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 200, easing: "ease-out" }); }
    if (this.picked.length === r.chars.length) this.check(r);
  }

  private check(r: OrderRound): void {
    const ok = this.picked.map((i) => r.chips.at(i)).join("") === r.word.zh;
    if (ok) { this.correct += 1; this.o.speak(r.word.zh); }
    this.o.onAnswer?.(r.word.id, ok);
    this.slots.classList.toggle("is-ok", ok);
    this.slots.classList.toggle("is-miss", !ok);
    this.feedback.textContent = ok ? this.o.t("arcade.quiz.right", { streak: this.correct }) : this.o.t("arcade.order.answer", { zh: r.word.zh });
    this.index += 1;
    this.kit.after(NEXT_MS, () => { this.slots.classList.remove("is-ok", "is-miss"); this.show(); });
  }

  /** Dọn sạch. */
  destroy(): void { this.kit.destroy(); this.root.remove(); }
}

/** Tạo ván xếp chữ thành từ. */
export function createOrderGame(container: HTMLElement, o: ArcadeOptions): ArcadeGame {
  return new OrderGame(container, o);
}
