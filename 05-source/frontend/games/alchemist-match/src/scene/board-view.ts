/**
 * @file 05-source/frontend/games/alchemist-match/src/scene/board-view.ts
 * @purpose DOM của Ghép cặp giả kim: thanh lượt (tổ), hai cột lọ (nút ≥ 56 px, chữ/công thức qua renderRichText — không innerHTML), dòng trạng thái aria-live, nút "Bàn mới", canvas pháo giấy
 * @exports MatchView, createMatchView
 * @reuses ui (renderRichText), logic/board (Board)
 * @standards SEC (không innerHTML từ dữ liệu), MOB (ô chạm lớn), rule 7, rule 8 (không chỉ màu: lọ đã ghép có dấu ✓)
 * @change openspec/changes/game-alchemist-match
 */
import { renderRichText } from "@classplay/ui";
import type { RichText } from "@classplay/contracts";
import type { Board } from "../logic/board";

/** Các phần tử của bàn chơi. */
export interface MatchView {
  readonly root: HTMLElement;
  readonly canvas: HTMLCanvasElement;
  readonly newRound: HTMLButtonElement;
  readonly left: HTMLButtonElement[];
  readonly right: HTMLButtonElement[];
  /** Vẽ bàn mới (xoá bàn cũ). */
  render(board: Board, prompt: RichText): void;
  setTurn(text: string): void;
  setStatus(text: string): void;
  /** Đánh dấu thẻ đang chọn / đã ghép. */
  mark(side: "left" | "right", i: number, state: "selected" | "idle" | "matched"): void;
  showEmpty(text: string): void;
}

/** Tạo phần tử có lớp. */
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string): HTMLElementTagNameMap[K] => { const e = document.createElement(tag); e.className = cls; return e; };

/** Phần tử dùng để vẽ một bàn. */
interface Parts { readonly board: HTMLElement; readonly prompt: HTMLElement; readonly view: MatchView; readonly t: (k: string) => string }

/** Một cột lọ (side + chỉ số trong dataset để bắt sự kiện ở gốc). */
function column(side: "left" | "right", cards: Board["left"], label: string, out: HTMLButtonElement[]): HTMLElement {
  const col = el("div", "am-col am-col--" + side);
  col.setAttribute("role", "group");
  col.setAttribute("aria-label", label);
  for (const [i, c] of cards.entries()) {
    const btn = el("button", "am-flask");
    btn.type = "button";
    btn.dataset["side"] = side;
    btn.dataset["i"] = String(i);
    void renderRichText(btn, c.content);
    col.append(btn);
    out.push(btn);
  }
  return col;
}

/** Vẽ bàn mới (xoá bàn cũ). */
function renderBoard(p: Parts, b: Board, text: RichText): void {
  p.prompt.replaceChildren();
  void renderRichText(p.prompt, text);
  p.view.left.splice(0);
  p.view.right.splice(0);
  p.board.replaceChildren(
    column("left", b.left, p.t("game.alchemistMatch.leftLabel"), p.view.left),
    column("right", b.right, p.t("game.alchemistMatch.rightLabel"), p.view.right),
  );
}

/** Dựng khung (một lần). */
export function createMatchView(container: HTMLElement, t: (k: string, p?: Readonly<Record<string, string | number>>) => string): MatchView {
  const root = el("div", "am");
  const top = el("div", "am-top");
  const turn = el("p", "am-turn");
  const newRound = el("button", "cp-button cp-button--primary am-new");
  newRound.type = "button";
  newRound.textContent = t("game.alchemistMatch.newRound");
  top.append(turn);
  const prompt = el("p", "am-prompt");
  const board = el("div", "am-board");
  const status = el("p", "am-status");
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  const canvas = el("canvas", "am-fx");
  canvas.setAttribute("aria-hidden", "true");
  const bottom = el("div", "am-bottom");
  bottom.append(status, newRound);
  root.append(top, prompt, board, bottom, canvas);
  container.append(root);
  const view: MatchView = {
    root, canvas, newRound, left: [], right: [],
    render(b, text) { renderBoard({ board, prompt, view, t }, b, text); },
    setTurn(text) { turn.textContent = text; },
    setStatus(text) { status.textContent = text; },
    mark(side, i, state) {
      const btn = (side === "left" ? view.left : view.right).at(i);
      if (!btn) return;
      btn.setAttribute("aria-pressed", String(state === "selected"));
      btn.dataset["state"] = state;
      btn.disabled = state === "matched";
    },
    showEmpty(text) { board.replaceChildren(); prompt.textContent = ""; status.textContent = text; }, // nút "Bàn mới" vẫn bấm được: ngân hàng câu hỏi có thể về sau
  };
  return view;
}
