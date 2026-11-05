/**
 * @file 05-source/frontend/games/radar-spotlight/src/scene/grid-view.ts
 * @purpose Bố cục DOM của Đèn pha: thanh trên (tiêu đề, nút "Bật đèn!", gợi ý), lưới thẻ tên cả lớp, lớp đèn (một phần tử di chuyển), thẻ kết quả, canvas pháo giấy; chỉ hiển thị
 * @exports CardInfo, SpotView, createSpotView
 * @reuses contracts (Localizer)
 * @standards rule 7 (chữ qua i18n), rule 8 (tổ = chấm màu + chữ), UX-01 (một nút chính), MOB-01, SEC-24 (textContent)
 * @change openspec/changes/game-radar-spotlight
 */
import type { Localizer } from "@classplay/contracts";

/** Một thẻ tên. */
export interface CardInfo { readonly name: string; readonly team?: { readonly name: string; readonly colorToken: string } }

/** Các phần của giao diện. */
export interface SpotView {
  readonly root: HTMLElement;
  readonly grid: HTMLElement;
  readonly light: HTMLElement;
  readonly cards: readonly HTMLElement[];
  readonly result: HTMLElement;
  readonly go: HTMLButtonElement;
  readonly canvas: HTMLCanvasElement;
  /** Toạ độ để đặt tâm đèn lên thẻ i (theo lưới). */
  centerOf(i: number): { readonly x: number; readonly y: number };
  beginSweep(): void;
  finish(i: number, card: CardInfo): void;
}

const MAX_COLS = 10;
const WIDE = 1.8;
const TALL = 1.6;

/** Phần tử có class (+ thuộc tính). */
function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, attrs: Readonly<Record<string, string>> = {}): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.className = cls;
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

/** Thẻ tên: tên gọi + chấm tổ (chữ tên tổ trong title để không chỉ dựa vào màu). */
function card(c: CardInfo, i: number): HTMLElement {
  const li = el("li", `rs-card${c.team ? ` rs-team--${c.team.colorToken}` : ""}`, { "data-index": String(i), "data-testid": "spot-card" });
  const name = el("span", "rs-card__name");
  name.textContent = c.name;
  li.append(name);
  if (c.team) { li.title = c.team.name; li.append(el("span", "rs-card__dot", { "aria-hidden": "true" })); }
  return li;
}

/** Thanh trên: tiêu đề, nút, gợi ý. */
function header(t: Localizer["t"], empty: boolean) {
  const bar = el("div", "rs-bar");
  const title = el("h2", "rs-title");
  title.textContent = t("game.radarSpotlight.title");
  const go = el("button", "cp-button cp-button--primary rs-go", { type: "button", "data-testid": "spot-go" });
  go.textContent = t("game.radarSpotlight.go");
  go.disabled = empty;
  const hint = el("p", "rs-hint", empty ? { "data-testid": "spot-empty" } : {});
  hint.textContent = t(empty ? "game.radarSpotlight.empty" : "game.radarSpotlight.hint");
  bar.append(title, go, hint);
  return { bar, go };
}

/** Phần tử gốc với số cột/hàng của lưới (gần tỉ lệ 16:9, tối đa 10 cột). */
function gridRoot(n: number): HTMLElement {
  const root = el("div", "rs", { "data-state": "idle" });
  const cols = Math.max(1, Math.min(MAX_COLS, Math.ceil(Math.sqrt(n * WIDE))));
  root.style.setProperty("--rs-cols", String(cols));
  root.style.setProperty("--rs-rows", String(Math.max(1, Math.ceil(n / cols))));
  const tall = Math.max(1, Math.min(MAX_COLS, Math.ceil(Math.sqrt(n / TALL)))); // khung dọc (điện thoại): ít cột, tên đọc được
  root.style.setProperty("--rs-cols-tall", String(tall));
  root.style.setProperty("--rs-rows-tall", String(Math.max(1, Math.ceil(n / tall))));
  return root;
}

/** Dựng giao diện trong `container`. */
export function createSpotView(container: HTMLElement, t: Localizer["t"], list: readonly CardInfo[]): SpotView {
  const root = gridRoot(list.length);
  if (list.some((c) => c.team)) root.classList.add("has-teams"); // chừa góc phải trên cho bảng điểm tổ của host
  const { bar, go } = header(t, list.length === 0);
  const stage = el("div", "rs-stage");
  const grid = el("ul", "rs-grid");
  const cards = list.map(card);
  grid.append(...cards);
  const light = el("div", "rs-light", { "aria-hidden": "true", "data-testid": "spot-light" });
  const result = el("div", "rs-result", { "data-testid": "spot-result", role: "status", "aria-live": "polite" });
  result.hidden = true;
  stage.append(grid, light);
  bar.append(result);
  const canvas = el("canvas", "rs-confetti", { "aria-hidden": "true" });
  root.append(bar, stage, canvas);
  container.append(root);
  return {
    root, grid, light, cards, result, go, canvas,
    centerOf(i) {
      const c = cards.at(i);
      if (!c) return { x: 0, y: 0 };
      return { x: c.offsetLeft + c.offsetWidth / 2 - light.offsetWidth / 2, y: c.offsetTop + c.offsetHeight / 2 - light.offsetHeight / 2 };
    },
    beginSweep() {
      root.dataset["state"] = "sweeping";
      result.hidden = true;
      for (const c of cards) c.classList.remove("is-chosen", "is-dim");
    },
    finish(i, info) {
      root.dataset["state"] = "done";
      for (const [k, c] of cards.entries()) { c.classList.toggle("is-chosen", k === i); c.classList.toggle("is-dim", k !== i); }
      const name = el("p", "rs-result__name");
      name.textContent = t("game.radarSpotlight.called", { name: info.name });
      result.replaceChildren(name);
      if (info.team) { const chip = el("p", `rs-result__team rs-team--${info.team.colorToken}`); chip.textContent = info.team.name; result.append(chip); }
      result.hidden = false;
      go.textContent = t("game.radarSpotlight.again");
    },
  };
}
