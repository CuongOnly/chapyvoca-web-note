/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/bubble-game.ts
 * @purpose Trò "Bắn bong bóng Pinyin" (thay "Từ rơi" của SyncLearn — không mạng sống): chữ Hán + pinyin ở trên, 4 bong bóng nghĩa bay lên (WAAPI transform); chạm đúng → nổ + câu mới, chạm sai → bong bóng lắc và mờ đi; bong bóng bay hết → câu mới; ván 60 giây; giảm chuyển động → bong bóng đứng yên
 * @exports createBubbleGame, BUBBLE_SECONDS
 * @reuses arcade-logic (buildChoices, ARCADE_XP, Choice), arcade-kit
 * @standards rule 1, rule 4, rule 6 (không trừ, không "thua"), rule 8 (≤ 3 nháy/giây, giảm chuyển động = tĩnh), PERFORMANCE §4 (chỉ transform/opacity)
 * @change openspec/changes/zh-games
 */
import { ARCADE_XP, buildChoices, type Choice } from "./arcade-logic";
import { h, Kit, type ArcadeGame, type ArcadeOptions } from "./arcade-kit";

/** Thời lượng ván (giây). */
export const BUBBLE_SECONDS = 60;
const MAX_QUESTIONS = 40;
const RISE_MS = 7000;
const STAGGER_MS = 450;
const TICK_MS = 1000;
const BUBBLE_ROOM = 140;

/** Một ván bong bóng. */
class BubbleGame implements ArcadeGame {
  private readonly kit: Kit;
  private readonly root = h("div", "za-bubbles");
  private readonly prompt = h("p", "za-prompt");
  private readonly pinyin = h("p", "za-meaning");
  private readonly sky = h("div", "za-sky");
  private readonly clock = h("p", "za-clock");
  private readonly qs: readonly Choice[];
  private index = 0;
  private correct = 0;
  private left = BUBBLE_SECONDS;
  private flying = 0;
  private rises: Animation[] = [];

  /** Dựng bầu trời + câu đầu + đồng hồ. */
  constructor(container: HTMLElement, private readonly o: ArcadeOptions) {
    this.kit = new Kit(o.reduced);
    this.qs = buildChoices(o.words, MAX_QUESTIONS, o.rng);
    this.prompt.lang = "zh";
    this.clock.setAttribute("aria-live", "off");
    this.root.append(this.clock, this.prompt, this.pinyin, this.sky);
    container.append(this.root);
    this.tick();
    this.ask();
  }

  private paintClock(): void { this.clock.textContent = this.o.t("arcade.bubbles.clock", { s: this.left, n: this.correct }); }

  private tick(): void {
    this.paintClock();
    if (this.left <= 0) { this.finish(); return; }
    this.kit.after(TICK_MS, () => { this.left -= 1; this.tick(); }); // trừ sau mỗi nhịp → số hiện luôn khớp `left`
  }

  private ask(): void {
    const q = this.qs.at(this.index % Math.max(1, this.qs.length));
    if (!q || this.left <= 0) return;
    this.prompt.textContent = q.word.zh;
    this.pinyin.textContent = q.word.pinyin;
    this.o.speak(q.word.zh);
    const at = this.index;
    this.flying = q.options.length;
    for (const a of this.rises) a.cancel(); // bong bóng câu trước thôi bay (không chạy ngầm trên nút đã gỡ)
    this.rises = [];
    const lift = this.sky.clientHeight + BUBBLE_ROOM; // đọc bố cục một lần mỗi câu
    this.sky.replaceChildren(...q.options.map((text, i) => this.bubble({ text, i, q, at, lift })));
  }

  private bubble(p: { readonly text: string; readonly i: number; readonly q: Choice; readonly at: number; readonly lift: number }): HTMLButtonElement {
    const b = h("button", `za-bubble za-bubble--${String(p.i)}`, p.text);
    b.type = "button";
    b.dataset["testid"] = p.i === p.q.answer ? "bubble-right" : "bubble";
    const rise = this.kit.animate(b, [{ transform: "translateY(0)" }, { transform: `translateY(${String(-p.lift)}px)` }], { duration: RISE_MS, delay: p.i * STAGGER_MS, easing: "linear", fill: "forwards" });
    if (rise) { this.rises.push(rise); rise.addEventListener("finish", () => { this.gone(p.at); }); }
    this.kit.on(b, "click", () => { this.hit(b, p.i === p.q.answer, p.at, rise); });
    return b;
  }

  private hit(b: HTMLButtonElement, ok: boolean, at: number, rise: Animation | null): void {
    if (at !== this.index || b.disabled) return;
    b.toggleAttribute("disabled", true);
    const word = this.qs.at(at % Math.max(1, this.qs.length))?.word;
    if (word) this.o.onAnswer?.(word.id, ok);
    if (!ok) { b.classList.add("is-miss"); this.kit.animate(b, [{ opacity: 1 }, { opacity: 0.35 }], { duration: 300, fill: "forwards" }); return; }
    this.correct += 1;
    this.paintClock();
    b.classList.add("is-pop");
    const from = getComputedStyle(b).transform; // nổ tại chỗ: dừng bay rồi phóng to + mờ
    rise?.cancel();
    this.kit.animate(b, [{ transform: from, opacity: 1 }, { transform: `${from === "none" ? "" : from} scale(1.4)`, opacity: 0 }], { duration: 250, fill: "forwards" });
    this.next();
  }

  private gone(at: number): void {
    if (at !== this.index) return;
    this.flying -= 1;
    if (this.flying <= 0) this.next();
  }

  private next(): void {
    this.index += 1;
    this.kit.after(this.kit.reduced ? 0 : 260, () => { this.ask(); });
  }

  private finish(): void {
    this.sky.replaceChildren();
    this.o.onFinish({ correct: this.correct, total: this.index, xp: this.correct * ARCADE_XP });
  }

  /** Dọn sạch. */
  destroy(): void { this.kit.destroy(); this.root.remove(); }
}

/** Tạo ván bong bóng trong `container`. */
export function createBubbleGame(container: HTMLElement, o: ArcadeOptions): ArcadeGame {
  return new BubbleGame(container, o);
}
