/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/match-game.ts
 * @purpose Trò "Ghép thẻ từ vựng": lưới thẻ úp, lật hai thẻ — chữ Hán khớp nghĩa thì giữ mở (✓, nảy), không khớp thì úp lại sau 0,8 s (không trừ điểm); ghép hết → kết thúc (+5 XP mỗi cặp)
 * @exports createMatchGame, MATCH_PAIRS
 * @reuses arcade-logic (buildPairs, ARCADE_XP, MatchCard), arcade-kit
 * @standards rule 1 (bố cục quyết định trước), rule 4, rule 6, rule 8 (✓ không chỉ màu), MOB (thẻ ≥ 56 px)
 * @change openspec/changes/zh-games
 */
import { ARCADE_XP, buildPairs, type MatchCard } from "./arcade-logic";
import { h, Kit, type ArcadeGame, type ArcadeOptions } from "./arcade-kit";

/** Số cặp mỗi ván. */
export const MATCH_PAIRS = 6;
const FLIP_BACK_MS = 800;

/** Một ván ghép thẻ. */
class MatchGame implements ArcadeGame {
  private readonly kit: Kit;
  private readonly root = h("div", "za-match");
  private readonly status = h("p", "za-status");
  private open: { readonly card: MatchCard; readonly el: HTMLButtonElement }[] = [];
  private matched = 0;
  private turns = 0;
  private readonly cards: readonly MatchCard[];

  /** Dựng lưới. */
  constructor(container: HTMLElement, private readonly o: ArcadeOptions) {
    this.kit = new Kit(o.reduced);
    this.cards = buildPairs(o.words, MATCH_PAIRS, o.rng);
    const grid = h("div", "za-grid");
    for (const c of this.cards) grid.append(this.cardEl(c));
    this.status.setAttribute("role", "status");
    this.root.append(this.status, grid);
    container.append(this.root);
    this.say();
  }

  private cardEl(c: MatchCard): HTMLButtonElement {
    const b = h("button", `za-card za-card--${c.face}`);
    b.type = "button";
    b.setAttribute("aria-label", this.o.t("arcade.match.hidden"));
    b.dataset["testid"] = "match-card";
    this.kit.on(b, "click", () => { this.flip(c, b); });
    return b;
  }

  private flip(c: MatchCard, el: HTMLButtonElement): void {
    if (this.open.length >= 2 || el.classList.contains("is-open")) return;
    el.classList.add("is-open");
    el.replaceChildren(c.text);
    el.setAttribute("aria-label", c.text);
    if (c.face === "zh") { el.setAttribute("lang", "zh"); this.o.speak(c.text); }
    this.kit.animate(el, [{ transform: "rotateY(90deg)" }, { transform: "rotateY(0)" }], { duration: 220, easing: "ease-out" });
    this.open.push({ card: c, el });
    if (this.open.length === 2) this.check();
  }

  private check(): void {
    const [a, b] = this.open;
    if (!a || !b) return;
    this.turns += 1;
    if (a.card.pair === b.card.pair) {
      for (const x of [a, b]) { x.el.classList.add("is-matched"); x.el.toggleAttribute("disabled", true); this.kit.animate(x.el, [{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 360, easing: "ease-out" }); }
      this.open = [];
      this.matched += 1;
      this.o.onAnswer?.(a.card.wordId, true);
      this.say();
      if (this.matched === this.cards.length / 2) this.kit.after(500, () => { this.o.onFinish({ correct: this.matched, total: this.matched, xp: this.matched * ARCADE_XP }); });
      return;
    }
    this.kit.after(FLIP_BACK_MS, () => { for (const x of [a, b]) this.hide(x.el); this.open = []; });
  }

  private hide(el: HTMLButtonElement): void {
    el.classList.remove("is-open");
    el.replaceChildren();
    el.removeAttribute("lang");
    el.setAttribute("aria-label", this.o.t("arcade.match.hidden"));
  }

  private say(): void { this.status.textContent = this.o.t("arcade.match.status", { n: this.matched, total: this.cards.length / 2, turns: this.turns }); }

  /** Dọn sạch. */
  destroy(): void { this.kit.destroy(); this.root.remove(); }
}

/** Tạo ván ghép thẻ trong `container`. */
export function createMatchGame(container: HTMLElement, o: ArcadeOptions): ArcadeGame {
  return new MatchGame(container, o);
}
