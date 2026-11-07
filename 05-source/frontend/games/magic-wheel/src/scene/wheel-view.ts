/**
 * @file 05-source/frontend/games/magic-wheel/src/scene/wheel-view.ts
 * @purpose Bố cục DOM của game: vùng vòng quay (bóng, đĩa, vành, trục, kim), cột phải (tiêu đề, thẻ kết quả, nút Quay), lớp pháo giấy; chỉ hiển thị
 * @exports WheelView, ResultInfo, createWheelView
 * @reuses scene/wheel-svg, contracts (Localizer)
 * @standards rule 7 (chữ qua i18n), rule 8 (tổ = chữ + chấm màu), UX-01 (một nút chính), MOB-01 (nút ≥ 56 px), SEC-24 (textContent)
 * @change openspec/changes/game-magic-wheel
 */
import type { Localizer } from "@classplay/contracts";
import { buildDisc, buildGlow, buildPointer, buildRim } from "./wheel-svg";

/** Thông tin hiện trên thẻ kết quả. */
export interface ResultInfo { readonly name: string; readonly team?: { readonly name: string; readonly colorToken: string } }

/** Các phần của giao diện game. */
export interface WheelView {
  readonly root: HTMLElement;
  readonly disc: HTMLElement;
  readonly pointer: HTMLElement;
  readonly hub: HTMLElement;
  readonly glow: HTMLElement;
  readonly card: HTMLElement;
  readonly spin: HTMLButtonElement;
  readonly canvas: HTMLCanvasElement;
  /** Sân khấu hồi hộp: lớp tối + hai luồng đèn (chỉ transform/opacity). */
  readonly spot: { readonly dim: HTMLElement; readonly beamA: HTMLElement; readonly beamB: HTMLElement };
  setSlices(labels: readonly string[]): void;
  setState(state: "idle" | "spinning" | "done"): void;
  showResult(r: ResultInfo): void;
  hideResult(): void;
  /** Ô thắng: thêm lớp sáng (không chỉ dựa vào màu: còn có viền + thẻ tên). */
  markSlice(index: number | null): void;
  /** Bắt đầu lượt: ẩn kết quả cũ, bỏ đánh dấu, trạng thái "đang quay". */
  beginSpin(): void;
  /** Kết thúc lượt: đánh dấu ô + lớp sáng (xoay đúng góc đĩa), hiện thẻ tên, trạng thái "xong". */
  finish(win: { readonly index: number; readonly n: number; readonly rotation: number }, r: ResultInfo): void;
}

/** Tạo phần tử HTML có class. */
function div(cls: string, attrs: Readonly<Record<string, string>> = {}): HTMLElement {
  const node = document.createElement("div");
  node.className = cls;
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  return node;
}

/** Cột phải: tiêu đề, thẻ kết quả, nút Quay, gợi ý phím. */
function buildSide(t: Localizer["t"], empty: boolean) {
  const side = div("mw-side");
  const title = document.createElement("h2");
  title.className = "mw-title";
  title.textContent = t("game.magicWheel.title");
  const card = div("mw-card", { "data-testid": "wheel-result", role: "status", "aria-live": "polite" });
  card.hidden = true;
  const spin = document.createElement("button");
  spin.type = "button";
  spin.className = "cp-button cp-button--primary mw-spin";
  spin.dataset["testid"] = "wheel-spin";
  spin.textContent = t("game.magicWheel.spin");
  spin.disabled = empty;
  const hint = document.createElement("p");
  hint.className = "mw-hint";
  hint.textContent = t(empty ? "game.magicWheel.empty" : "game.magicWheel.hint");
  if (empty) hint.dataset["testid"] = "wheel-empty";
  side.append(title, card, spin, hint);
  return { side, card, spin };
}

/** Điền thẻ kết quả: tên to + tổ (chấm màu + chữ). */
function fillCard(card: HTMLElement, r: ResultInfo, t: Localizer["t"]): void {
  const name = document.createElement("p");
  name.className = "mw-card__name";
  name.textContent = t("game.magicWheel.called", { name: r.name });
  card.replaceChildren(name);
  if (r.team) {
    const chip = document.createElement("p");
    chip.className = `mw-card__team mw-team--${r.team.colorToken}`;
    chip.textContent = r.team.name;
    card.append(chip);
  }
}

/** Lớp sân khấu hồi hộp: lớp tối + hai luồng đèn (trang trí, aria-hidden). */
function buildSpot(): { readonly spot: WheelView["spot"]; readonly layer: HTMLElement } {
  const spot = { dim: div("mw-dim"), beamA: div("mw-beam mw-beam--a"), beamB: div("mw-beam mw-beam--b") };
  const layer = div("mw-spot", { "aria-hidden": "true" });
  layer.append(spot.dim, spot.beamA, spot.beamB);
  return { spot, layer };
}

/** Dựng giao diện trong `container`. */
export function createWheelView(container: HTMLElement, t: Localizer["t"], labels: readonly string[]): WheelView {
  const root = div("mw", { "data-state": "idle" });
  const stage = div("mw-wheel");
  const disc = div("mw-disc", { "data-testid": "wheel-disc" });
  disc.append(buildDisc(labels));
  const pointer = div("mw-pointer");
  pointer.append(buildPointer());
  const glow = div("mw-glow", { hidden: "" });
  const hub = div("mw-hub", { "aria-hidden": "true" });
  hub.textContent = "?";
  stage.append(div("mw-shadow"), disc, glow, buildRim(), hub, pointer);
  const { side, card, spin } = buildSide(t, labels.length === 0);
  const canvas = document.createElement("canvas");
  canvas.className = "mw-confetti";
  canvas.setAttribute("aria-hidden", "true");
  const body = div("mw-body"); // container query áp cho phần tử con, không cho chính container (.mw)
  body.append(stage, side);
  const { spot, layer } = buildSpot();
  root.append(body, layer, canvas);
  container.append(root);
  return {
    root, disc, pointer, hub, glow, card, spin, canvas, spot,
    setSlices(next) { disc.replaceChildren(buildDisc(next)); },
    setState(state) { root.dataset["state"] = state; spin.textContent = t(state === "done" ? "game.magicWheel.again" : "game.magicWheel.spin"); },
    showResult(r) { fillCard(card, r, t); card.hidden = false; hub.textContent = r.name.at(0)?.toLocaleUpperCase() ?? "?"; },
    hideResult() { card.hidden = true; },
    markSlice(index) {
      for (const g of disc.querySelectorAll(".mw-slice")) g.classList.toggle("is-winner", index !== null && g.getAttribute("data-slice") === String(index));
    },
    beginSpin() { this.hideResult(); this.markSlice(null); glow.hidden = true; this.setState("spinning"); },
    finish(win, r) {
      this.setState("done");
      this.markSlice(win.index);
      glow.replaceChildren(buildGlow(win.index, win.n));
      glow.style.transform = `rotate(${String(win.rotation)}deg)`;
      glow.hidden = false;
      this.showResult(r);
    },
  };
}
