/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/arcade-kit.ts
 * @purpose Bộ khung chung cho trò chơi học từ (module mệnh lệnh, không React trong vòng chơi): tạo phần tử, listener qua AbortController, timer + WAAPI được theo dõi để destroy() dọn sạch; giảm chuyển động → không animate; kiểu tuỳ chọn/kết quả dùng chung
 * @exports ArcadeOptions, ArcadeResult, ArcadeGame, Kit, h
 * @reuses arcade-logic (ArcadeWord), contracts (Rng)
 * @standards rule 2 (module mệnh lệnh gắn vào container), rule 4 (destroy giải phóng hết), rule 8, PERFORMANCE §4 (WAAPI transform/opacity)
 * @change openspec/changes/zh-games
 */
import type { Rng } from "@classplay/contracts";
import type { ArcadeWord } from "./arcade-logic";

/** Tuỳ chọn khi tạo một trò chơi. */
export interface ArcadeOptions {
  readonly words: readonly ArcadeWord[];
  readonly rng: Rng;
  readonly reduced: boolean;
  readonly t: (key: string, params?: Record<string, string | number>) => string;
  readonly speak: (text: string) => void;
  readonly onFinish: (r: ArcadeResult) => void;
}

/** Kết quả một ván (chỉ số đúng; XP ≥ 0). */
export interface ArcadeResult { readonly correct: number; readonly total: number; readonly xp: number }

/** Một ván đang chạy. */
export interface ArcadeGame { destroy(): void }

/** Tạo phần tử có lớp + chữ (textContent — không bao giờ innerHTML). */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
}

/** Dụng cụ có theo dõi tài nguyên của một ván. */
export class Kit {
  private readonly ac = new AbortController();
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private readonly anims = new Set<Animation>();
  /** Tạo cho chế độ chuyển động hiện tại. */
  constructor(readonly reduced: boolean) {}

  /** Nghe sự kiện (gỡ khi destroy). */
  on(el: EventTarget, type: string, fn: (e: Event) => void): void { el.addEventListener(type, fn, { signal: this.ac.signal }); }

  /** Chạy sau `ms` (huỷ khi destroy). */
  after(ms: number, fn: () => void): void {
    const id = setTimeout(() => { this.timers.delete(id); if (!this.ac.signal.aborted) fn(); }, ms);
    this.timers.add(id);
  }

  /** WAAPI (bỏ qua khi giảm chuyển động hoặc trình duyệt không có) → Animation | null. */
  animate(el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions): Animation | null {
    if (this.reduced || typeof el.animate !== "function") return null;
    const a = el.animate(frames, opts);
    this.anims.add(a);
    a.addEventListener("finish", () => { this.anims.delete(a); });
    return a;
  }

  /** Đã huỷ? */
  get dead(): boolean { return this.ac.signal.aborted; }

  /** Dọn sạch: listener, timer, animation. */
  destroy(): void {
    this.ac.abort();
    for (const id of this.timers) clearTimeout(id);
    this.timers.clear();
    for (const a of this.anims) a.cancel();
    this.anims.clear();
  }
}
