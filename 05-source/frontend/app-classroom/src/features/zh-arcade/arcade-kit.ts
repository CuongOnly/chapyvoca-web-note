/**
 * @file 05-source/frontend/app-classroom/src/features/zh-arcade/arcade-kit.ts
 * @purpose Bộ khung chung cho trò chơi học từ (module mệnh lệnh, không React trong vòng chơi): tạo phần tử, listener qua AbortController, timer + WAAPI được theo dõi để destroy() dọn sạch; ẩn tab → tạm dừng timer + animation (giữ thời gian còn lại), hiện lại → chạy tiếp; giảm chuyển động/yên tĩnh → không animate
 * @exports ArcadeOptions, ArcadeResult, ArcadeGame, Kit, h
 * @reuses arcade-logic (ArcadeWord), contracts (Rng)
 * @standards rule 2 (module mệnh lệnh gắn vào container), rule 4 (destroy giải phóng hết), rule 8, PERFORMANCE §4 (WAAPI transform/opacity; dừng khi tab ẩn)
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
  /** Máy đọc được tiếng Trung? (false → trò nghe hiện pinyin thay âm thanh) */
  readonly voice?: boolean;
  /** Mỗi câu trả lời (id từ, đúng?) — trang ghi vào trí nhớ SRS. */
  readonly onAnswer?: (wordId: number, correct: boolean) => void;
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

/** Một hẹn giờ dừng/chạy lại được (giữ thời gian còn lại). */
class Timer {
  private id: ReturnType<typeof setTimeout> | null = null;
  private due = 0;
  /** Tạo với thời gian chờ + việc cần làm. */
  constructor(private left: number, private readonly fire: () => void) {}
  /** Bắt đầu / chạy tiếp. */
  arm(): void { this.due = performance.now() + this.left; this.id = setTimeout(this.fire, this.left); }
  /** Tạm dừng (nhớ thời gian còn lại). */
  pause(): void { if (this.id === null) return; clearTimeout(this.id); this.id = null; this.left = Math.max(0, this.due - performance.now()); }
}

/** Dụng cụ có theo dõi tài nguyên của một ván. */
export class Kit {
  private readonly ac = new AbortController();
  private readonly timers = new Set<Timer>();
  private readonly anims = new Set<Animation>();
  private hidden = false;

  /** Tạo cho chế độ chuyển động hiện tại; tự dừng/chạy theo tab ẩn/hiện. */
  constructor(readonly reduced: boolean) {
    if (typeof document !== "undefined") this.on(document, "visibilitychange", () => { this.setHidden(document.visibilityState === "hidden"); });
  }

  /** Nghe sự kiện (gỡ khi destroy). */
  on(el: EventTarget, type: string, fn: (e: Event) => void): void { el.addEventListener(type, fn, { signal: this.ac.signal }); }

  /** Chạy sau `ms` (dừng khi tab ẩn, huỷ khi destroy). */
  after(ms: number, fn: () => void): void {
    const t: Timer = new Timer(ms, () => { this.timers.delete(t); if (!this.dead) fn(); });
    this.timers.add(t);
    if (!this.hidden) t.arm();
  }

  private setHidden(hidden: boolean): void {
    if (hidden === this.hidden) return;
    this.hidden = hidden;
    for (const t of this.timers) { if (hidden) t.pause(); else t.arm(); }
    for (const a of this.anims) { if (hidden) a.pause(); else a.play(); }
  }

  /** WAAPI (bỏ qua khi giảm chuyển động hoặc trình duyệt không có) → Animation | null. */
  animate(el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions): Animation | null {
    if (this.reduced || typeof el.animate !== "function") return null;
    const a = el.animate(frames, opts);
    this.anims.add(a);
    const drop = (): void => { this.anims.delete(a); };
    a.addEventListener("finish", drop);
    a.addEventListener("cancel", drop);
    return a;
  }

  /** Đã huỷ? */
  get dead(): boolean { return this.ac.signal.aborted; }

  /** Dọn sạch: listener, timer, animation. */
  destroy(): void {
    this.ac.abort();
    for (const t of this.timers) t.pause();
    this.timers.clear();
    for (const a of [...this.anims]) a.cancel();
    this.anims.clear();
  }
}
