/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/listen-game.ts
 * @purpose Trò "Nghe chọn chữ": máy đọc một từ (tự đọc khi mở câu, bấm 🔊 nghe lại) → chọn đúng chữ Hán trong 4 lựa chọn; đúng → +5 XP, hiện pinyin + nghĩa; chưa đúng → hiện chữ đúng + pinyin (không trừ); máy không đọc được → hiện pinyin thay âm thanh; 10 câu
 * @exports createListenGame, LISTEN_ROUNDS
 * @reuses arcade-logic (buildListenChoices, ARCADE_XP, Choice), arcade-kit
 * @standards rule 1 (câu hỏi quyết định trước), rule 4, rule 6, rule 8 (đúng có ✓ + chữ), rule 13 (âm thanh luôn có cách khác: pinyin), MOB (nút ≥ 56 px)
 * @change openspec/changes/zh-games-plus
 */
import { ARCADE_XP, buildListenChoices, type Choice } from "./arcade-logic";
import { h, Kit, type ArcadeGame, type ArcadeOptions } from "./arcade-kit";

/** Số câu mỗi ván. */
export const LISTEN_ROUNDS = 10;
const NEXT_MS = 1300;

/** Một ván nghe chọn chữ. */
class ListenGame implements ArcadeGame {
  private readonly kit: Kit;
  private readonly root = h("div", "za-listen");
  private readonly play = h("button", "za-ear", "🔊");
  private readonly hint = h("p", "za-meaning");
  private readonly options = h("div", "za-options za-options--zh");
  private readonly feedback = h("p", "za-feedback");
  private readonly qs: readonly Choice[];
  private index = 0;
  private correct = 0;
  private locked = false;

  /** Dựng nút nghe + câu đầu. */
  constructor(container: HTMLElement, private readonly o: ArcadeOptions) {
    this.kit = new Kit(o.reduced);
    this.qs = buildListenChoices(o.words, LISTEN_ROUNDS, o.rng);
    this.play.type = "button";
    this.play.setAttribute("aria-label", o.t("arcade.listen.again"));
    this.feedback.setAttribute("role", "status");
    this.kit.on(this.play, "click", () => { this.say(); });
    this.root.append(this.play, this.hint, this.options, this.feedback);
    container.append(this.root);
    this.ask();
  }

  private say(): void {
    const q = this.qs.at(this.index);
    if (!q) return;
    this.o.speak(q.word.zh);
    this.kit.animate(this.play, [{ transform: "scale(1)" }, { transform: "scale(1.15)" }, { transform: "scale(1)" }], { duration: 320, easing: "ease-out" });
  }

  private ask(): void {
    const q = this.qs.at(this.index);
    if (!q) { this.o.onFinish({ correct: this.correct, total: this.qs.length, xp: this.correct * ARCADE_XP }); return; }
    this.locked = false;
    this.hint.textContent = this.o.voice === false ? q.word.pinyin : this.o.t("arcade.listen.prompt");
    this.feedback.textContent = this.o.t("arcade.listen.round", { n: this.index + 1, total: this.qs.length });
    this.options.replaceChildren(...q.options.map((text, i) => this.optionEl(text, i, q)));
    this.say();
  }

  private optionEl(text: string, i: number, q: Choice): HTMLButtonElement {
    const b = h("button", "za-option za-option--zh", text);
    b.type = "button";
    b.lang = "zh";
    b.dataset["testid"] = i === q.answer ? "listen-right" : "listen-option";
    this.kit.on(b, "click", () => { this.answer(i, q); });
    return b;
  }

  private answer(i: number, q: Choice): void {
    if (this.locked) return;
    this.locked = true;
    const ok = i === q.answer;
    if (ok) this.correct += 1;
    this.o.onAnswer?.(q.word.id, ok);
    this.options.querySelectorAll("button").forEach((b, k) => { b.toggleAttribute("disabled", true); if (k === q.answer) b.classList.add("is-right"); });
    this.hint.textContent = `${q.word.pinyin} — ${q.word.meaning}`;
    this.feedback.textContent = ok ? this.o.t("arcade.listen.right") : this.o.t("arcade.listen.answer", { zh: q.word.zh, pinyin: q.word.pinyin });
    this.index += 1;
    this.kit.after(NEXT_MS, () => { this.ask(); });
  }

  /** Dọn sạch. */
  destroy(): void { this.kit.destroy(); this.root.remove(); }
}

/** Tạo ván nghe chọn chữ trong `container`. */
export function createListenGame(container: HTMLElement, o: ArcadeOptions): ArcadeGame {
  return new ListenGame(container, o);
}
