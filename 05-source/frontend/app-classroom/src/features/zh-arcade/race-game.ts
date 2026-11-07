/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/race-game.ts
 * @purpose Trò "Đua xe tri thức": 10 câu chữ Hán → chọn nghĩa; đúng → xe lao lên (transform) + chuỗi đúng; hết 10 s/câu hoặc chọn chưa đúng → hiện đáp án, xe đứng yên (không lùi, không trừ); về đích → cờ + kết quả
 * @exports createRaceGame, RACE_QUESTIONS
 * @reuses arcade-logic (buildChoices, ARCADE_XP, Choice), arcade-kit
 * @standards rule 1, rule 4, rule 6, rule 8 (đúng/sai có chữ + biểu tượng), MOB (nút ≥ 56 px)
 * @change openspec/changes/zh-games
 */
import { ARCADE_XP, buildChoices, type Choice } from "./arcade-logic";
import { h, Kit, type ArcadeGame, type ArcadeOptions } from "./arcade-kit";

/** Số câu mỗi ván. */
export const RACE_QUESTIONS = 10;
const QUESTION_MS = 10_000;
const NEXT_MS = 900;

/** Một ván đua xe. */
class RaceGame implements ArcadeGame {
  private readonly kit: Kit;
  private readonly root = h("div", "za-race");
  private readonly car = h("div", "za-car"); // xe vẽ bằng CSS (emoji hiện rất nhỏ trên Windows)
  private readonly prompt = h("p", "za-prompt");
  private readonly options = h("div", "za-options");
  private readonly feedback = h("p", "za-feedback");
  private readonly timer = h("div", "za-timer");
  private readonly qs: readonly Choice[];
  private index = 0;
  private correct = 0;
  private streak = 0;
  private locked = false;
  private bar: Animation | null = null;

  /** Dựng đường đua + câu đầu. */
  constructor(container: HTMLElement, private readonly o: ArcadeOptions) {
    this.kit = new Kit(o.reduced);
    this.qs = buildChoices(o.words, RACE_QUESTIONS, o.rng);
    const track = h("div", "za-track");
    track.append(this.car, h("span", "za-flag", "🏁"));
    this.feedback.setAttribute("role", "status");
    this.prompt.lang = "zh";
    this.root.append(track, this.timer, this.prompt, this.options, this.feedback);
    container.append(this.root);
    this.ask();
  }

  private ask(): void {
    const q = this.qs.at(this.index);
    if (!q) { this.finish(); return; }
    this.locked = false;
    this.prompt.textContent = q.word.zh;
    this.feedback.textContent = this.o.t("arcade.race.question", { n: this.index + 1, total: this.qs.length });
    this.options.replaceChildren(...q.options.map((text, i) => this.optionEl(text, i, q)));
    this.o.speak(q.word.zh);
    this.bar?.cancel();
    this.bar = this.kit.animate(this.timer, [{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], { duration: QUESTION_MS, fill: "forwards" }); // WAAPI: không reflow, dừng theo tab ẩn
    const at = this.index;
    this.kit.after(QUESTION_MS, () => { if (this.index === at && !this.locked) this.answer(-1, q); });
  }

  private optionEl(text: string, i: number, q: Choice): HTMLButtonElement {
    const b = h("button", "za-option", text);
    b.type = "button";
    b.dataset["testid"] = i === q.answer ? "race-right" : "race-option";
    this.kit.on(b, "click", () => { this.answer(i, q); });
    return b;
  }

  private answer(i: number, q: Choice): void {
    if (this.locked) return;
    this.locked = true;
    this.bar?.pause();
    const ok = i === q.answer;
    this.options.querySelectorAll("button").forEach((b, k) => { b.toggleAttribute("disabled", true); if (k === q.answer) b.classList.add("is-right"); });
    if (ok) { this.correct += 1; this.streak += 1; this.moveCar(); } else this.streak = 0;
    this.o.onAnswer?.(q.word.id, ok);
    this.feedback.textContent = ok ? this.o.t("arcade.race.right", { streak: this.streak }) : this.o.t("arcade.race.answer", { text: q.word.meaning, pinyin: q.word.pinyin });
    this.index += 1;
    this.kit.after(NEXT_MS, () => { this.ask(); });
  }

  private moveCar(): void {
    const pct = (this.correct / Math.max(1, this.qs.length)) * 100;
    this.car.style.setProperty("--za-pos", String(pct));
    this.kit.animate(this.car, [{ transform: "translateY(0) rotate(0)" }, { transform: "translateY(-8px) rotate(-6deg)" }, { transform: "translateY(0) rotate(0)" }], { duration: 420, easing: "ease-out" });
  }

  private finish(): void {
    this.bar?.cancel();
    this.o.onFinish({ correct: this.correct, total: this.qs.length, xp: this.correct * ARCADE_XP });
  }

  /** Dọn sạch. */
  destroy(): void { this.kit.destroy(); this.root.remove(); }
}

/** Tạo ván đua xe trong `container`. */
export function createRaceGame(container: HTMLElement, o: ArcadeOptions): ArcadeGame {
  return new RaceGame(container, o);
}
