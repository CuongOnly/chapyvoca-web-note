/**
 * @file 05-source/frontend/games/picture-match/src/scene/view.ts
 * @purpose DOM của Ghép ảnh – từ (dựng bằng createElement, không innerHTML): thanh trên (lượt, trạng thái, Bàn mới), hàng ảnh (ảnh gốc qua AssetPort — giữ nguyên độ phân giải, chỉ thu cho vừa ô; thiếu ảnh → chữ), ô đặt từ dưới mỗi ảnh, khay từ, canvas pháo giấy; đặt đúng → thẻ từ chuyển vào ô dưới ảnh
 * @exports PictureView, createPictureView
 * @reuses contracts (AssetPort), logic/state (Board)
 * @standards rule 5 (không innerHTML), WCAG (nút có nhãn, aria-live, không chỉ dựa màu), MOB (chạm ≥ 48 px)
 * @change openspec/changes/add-picture-match
 */
import type { AssetPort } from "@classplay/contracts";
import type { Board } from "../logic/state";

type T = (key: string, params?: Readonly<Record<string, string | number>>) => string;

/** Phần tử của game. */
export interface PictureView {
  readonly root: HTMLElement;
  readonly canvas: HTMLCanvasElement;
  readonly newRound: HTMLButtonElement;
  /** Thẻ ảnh (theo thứ tự bàn). */
  pictures(): readonly HTMLElement[];
  /** Thẻ từ (theo thứ tự bàn). */
  words(): readonly HTMLButtonElement[];
  render(board: Board, prompt: string): void;
  showEmpty(text: string): void;
  setTurn(text: string): void;
  setStatus(text: string): void;
  markWord(i: number, state: "idle" | "selected" | "miss"): void;
  /** Đặt đúng: thẻ từ vào ô dưới ảnh. */
  placeWord(word: number, picture: number): void;
}

/** Tạo phần tử có lớp. */
function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/** Thẻ ảnh + ô đặt từ. */
function pictureCard(assets: AssetPort, t: T, card: Board["pictures"][number], i: number): HTMLElement {
  const box = el("li", "pm-pic");
  box.dataset["i"] = String(i);
  const frame = el("div", "pm-pic__frame");
  const url = card.assetId ? assets.url(card.assetId) : null;
  if (url) {
    const img = el("img", "pm-pic__img");
    img.src = url; // ảnh gốc (blob:), không nén lại
    img.alt = card.caption;
    img.draggable = false;
    img.decoding = "async";
    frame.append(img);
  } else frame.append(el("span", "pm-pic__caption", card.caption));
  const slot = el("div", "pm-slot");
  slot.setAttribute("aria-label", t("game.pictureMatch.slot", { n: i + 1 }));
  box.append(frame, slot);
  return box;
}

/** Thanh trên. */
function topBar(t: T): { readonly bar: HTMLElement; readonly turn: HTMLElement; readonly status: HTMLElement; readonly prompt: HTMLElement; readonly button: HTMLButtonElement } {
  const bar = el("header", "pm-bar");
  const turn = el("p", "pm-turn");
  const prompt = el("p", "pm-prompt");
  const status = el("p", "pm-status");
  status.setAttribute("aria-live", "polite");
  const button = el("button", "pm-new", t("game.pictureMatch.newRound"));
  button.type = "button";
  bar.append(turn, prompt, status, button);
  return { bar, turn, status, prompt, button };
}

/** Tạo view trong `container`. */
export function createPictureView(container: HTMLElement, t: T, assets: AssetPort): PictureView {
  const root = el("div", "pm");
  const top = topBar(t);
  const gallery = el("ol", "pm-gallery");
  const tray = el("div", "pm-tray");
  tray.setAttribute("role", "group");
  tray.setAttribute("aria-label", t("game.pictureMatch.words"));
  const canvas = el("canvas", "pm-confetti");
  canvas.setAttribute("aria-hidden", "true");
  root.append(top.bar, gallery, tray, canvas);
  container.append(root);
  let pics: HTMLElement[] = [];
  let chips: HTMLButtonElement[] = [];
  return {
    root, canvas, newRound: top.button,
    pictures: () => pics,
    words: () => chips,
    render(board, prompt) {
      top.prompt.textContent = prompt;
      pics = board.pictures.map((c, i) => pictureCard(assets, t, c, i));
      chips = board.words.map((w, i) => { const b = el("button", "pm-word", w.text); b.type = "button"; b.dataset["i"] = String(i); return b; });
      gallery.replaceChildren(...pics);
      tray.replaceChildren(...chips);
    },
    showEmpty(text) { gallery.replaceChildren(el("li", "pm-empty", text)); tray.replaceChildren(); pics = []; chips = []; },
    setTurn(text) { top.turn.textContent = text; },
    setStatus(text) { top.status.textContent = text; },
    markWord(i, state) { const c = chips.at(i); if (c) c.dataset["state"] = state; },
    placeWord(w, p) {
      const chip = chips.at(w);
      const slot = pics.at(p)?.querySelector(".pm-slot");
      if (!chip || !slot) return;
      chip.dataset["state"] = "placed";
      chip.disabled = true;
      slot.append(chip);
      pics.at(p)?.setAttribute("data-done", "");
    },
  };
}
