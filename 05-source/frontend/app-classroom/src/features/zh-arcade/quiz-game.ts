/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/quiz-game.ts
 * @purpose Một khung trò trắc nghiệm cho 5 trò mới (Tìm chữ Hán, Đúng hay Sai, Điền chữ còn thiếu, Bắt thanh điệu, Thử thách 60 giây): đề lớn + gợi ý, nút đáp án to (chữ Hán hoặc chữ thường), đúng = sáng xanh + nảy + chuỗi 🔥, sai = lắc nhẹ + hiện đáp án (không trừ điểm); chế độ tính giờ: đồng hồ đếm lùi, trả lời càng nhiều càng tốt, combo ×2 từ chuỗi 5; mỗi câu ghi tiến độ từ (onAnswer); dọn sạch qua Kit
 * @exports QuizKind, createQuizGame
 * @reuses arcade-kit (h, Kit), arcade-logic (ARCADE_XP), quiz-logic
 * @standards rule 6 (chỉ cộng), rule 8 (giảm chuyển động: Kit bỏ hoạt ảnh), MOB (nút ≥ 56 px), rule 4
 * @change openspec/changes/add-arcade-seven
 */
import { ARCADE_XP } from "./arcade-logic";
import { h, Kit, type ArcadeGame, type ArcadeOptions } from "./arcade-kit";
import { buildFillQuiz, buildHanziQuiz, buildSprintQuiz, buildToneQuiz, buildTrueFalse, type Quiz } from "./quiz-logic";

/** Loại trò trắc nghiệm. */
export type QuizKind = "hanzi" | "truefalse" | "fill" | "tone" | "sprint";

const ROUNDS = 10;
const SPRINT_ROUNDS = 60;
const SPRINT_MS = 60_000;
const TICK_MS = 1000;
const NEXT_MS = 1100;
const FAST_NEXT_MS = 450;
const COMBO_AT = 5;
const MS = 1000;

/** Bộ câu hỏi theo loại. */
function questions(kind: QuizKind, o: ArcadeOptions): Quiz[] {
  if (kind === "hanzi") return buildHanziQuiz(o.words, ROUNDS, o.rng);
  if (kind === "truefalse") return buildTrueFalse(o.words, ROUNDS + 2, o.rng, [o.t("arcade.quiz.true"), o.t("arcade.quiz.false")]);
  if (kind === "fill") return buildFillQuiz(o.words, ROUNDS, o.rng);
  if (kind === "tone") return buildToneQuiz(o.words, ROUNDS, o.rng);
  return buildSprintQuiz(o.words, SPRINT_ROUNDS, o.rng);
}

/** Một ván trắc nghiệm. */
class QuizGame implements ArcadeGame {
  private readonly kit: Kit;
  private readonly root = h("div", "za-quiz");
  private readonly bar = h("p", "za-quiz__bar");
  private readonly prompt = h("p", "za-quiz__prompt");
  private readonly hint = h("p", "za-quiz__hint");
  private readonly options = h("div", "za-quiz__options");
  private readonly feedback = h("p", "za-feedback");
  private readonly qs: readonly Quiz[];
  private readonly timed: boolean;
  private index = 0;
  private correct = 0;
  private streak = 0;
  private xp = 0;
  private left = SPRINT_MS;
  private locked = false;
  private over = false;

  /** Dựng câu đầu (và đồng hồ nếu tính giờ). */
  constructor(container: HTMLElement, private readonly kind: QuizKind, private readonly o: ArcadeOptions) {
    this.kit = new Kit(o.reduced);
    this.qs = questions(kind, o);
    this.timed = kind === "sprint";
    this.root.classList.add(`za-quiz--${kind}`);
    this.feedback.setAttribute("role", "status");
    this.root.append(this.bar, this.prompt, this.hint, this.options, this.feedback);
    container.append(this.root);
    if (this.timed) this.tick();
    this.ask();
  }

  private tick(): void {
    this.bar.textContent = this.o.t("arcade.quiz.clock", { s: Math.ceil(this.left / MS), n: this.correct });
    if (this.left <= 0) { this.finish(); return; }
    this.kit.after(TICK_MS, () => { this.left -= TICK_MS; this.tick(); });
  }

  private ask(): void {
    const q = this.qs.at(this.index);
    if (!q || this.over) { this.finish(); return; }
    this.locked = false;
    if (!this.timed) this.bar.textContent = this.o.t("arcade.quiz.round", { n: this.index + 1, total: this.qs.length, streak: this.streak });
    this.prompt.textContent = q.prompt;
    this.prompt.lang = this.kind === "hanzi" ? "vi" : "zh";
    this.hint.textContent = q.hint;
    this.feedback.textContent = this.o.t(`arcade.${this.kind}.ask`);
    this.options.replaceChildren(...q.options.map((text, i) => this.optionEl(text, i, q)));
    this.kit.animate(this.prompt, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: "ease-out" });
  }

  private optionEl(text: string, i: number, q: Quiz): HTMLButtonElement {
    const b = h("button", q.zhOptions ? "za-quiz__opt za-quiz__opt--zh" : "za-quiz__opt", text);
    b.type = "button";
    if (q.zhOptions) b.lang = "zh";
    b.dataset["testid"] = i === q.answer ? "quiz-right" : "quiz-option";
    this.kit.on(b, "click", () => { this.answer(i, q, b); });
    return b;
  }

  private answer(i: number, q: Quiz, el: HTMLButtonElement): void {
    if (this.locked || this.over) return;
    this.locked = true;
    const ok = i === q.answer;
    this.score(ok);
    this.o.onAnswer?.(q.word.id, ok);
    this.options.querySelectorAll("button").forEach((b, k) => { b.toggleAttribute("disabled", true); if (k === q.answer) b.classList.add("is-right"); });
    this.react(ok, el);
    this.feedback.textContent = ok ? this.o.t(this.combo() ? "arcade.quiz.combo" : "arcade.quiz.right", { streak: this.streak }) : this.o.t("arcade.quiz.answer", { zh: q.word.zh, pinyin: q.word.pinyin, meaning: q.word.meaning });
    this.index += 1;
    this.kit.after(this.timed ? FAST_NEXT_MS : NEXT_MS, () => { this.ask(); });
  }

  /** Chuỗi đủ dài trong chế độ tính giờ → XP ×2. */
  private combo(): boolean { return this.timed && this.streak >= COMBO_AT; }

  /** Cập nhật chuỗi + điểm (chỉ cộng). */
  private score(ok: boolean): void {
    this.streak = ok ? this.streak + 1 : 0;
    if (!ok) return;
    this.correct += 1;
    this.xp += this.combo() ? ARCADE_XP * 2 : ARCADE_XP;
  }

  /** Nảy khi đúng, lắc nhẹ khi sai. */
  private react(ok: boolean, el: HTMLButtonElement): void {
    if (ok) { this.kit.animate(el, [{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 280, easing: "ease-out" }); return; }
    el.classList.add("is-wrong");
    this.kit.animate(el, [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 300 });
  }

  private finish(): void {
    if (this.over) return;
    this.over = true;
    this.o.onFinish({ correct: this.correct, total: this.timed ? this.index : this.qs.length, xp: this.xp });
  }

  /** Dọn sạch. */
  destroy(): void { this.over = true; this.kit.destroy(); this.root.remove(); }
}

/** Tạo một trò trắc nghiệm loại `kind`. */
export function createQuizGame(kind: QuizKind): (container: HTMLElement, o: ArcadeOptions) => ArcadeGame {
  return (container, o) => new QuizGame(container, kind, o);
}
