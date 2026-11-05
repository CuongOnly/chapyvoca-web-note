/**
 * @file 05-source/frontend/engine-kit/src/scheduler/frame-loop.ts
 * @purpose MỘT vòng requestAnimationFrame cho cả app: task có ưu tiên, tự dừng khi không còn task, lỗi một task không chặn task khác
 * @exports FrameTask, FrameLoop, MAX_DT_MS, createFrameLoop, sharedFrameLoop
 * @reuses -
 * @standards ALG-12 (một vòng rAF, không cấp phát mỗi khung), rule 4
 * @change openspec/changes/engine-core
 */

/** Công việc mỗi khung: dt (ms) từ khung trước và thời điểm hiện tại. */
export type FrameTask = (dtMs: number, nowMs: number) => void;

/** Vòng khung hình dùng chung. */
export interface FrameLoop {
  /** Thêm task; trả về hàm gỡ. Ưu tiên cao chạy trước. */
  add(task: FrameTask, priority?: number): () => void;
  readonly running: boolean;
  size(): number;
}

/** dt tối đa (ms): sau khi tab bị ẩn lâu, game không "nhảy cóc" cả phút. */
export const MAX_DT_MS = 100;

interface Entry { readonly task: FrameTask; readonly priority: number; dead: boolean }

/** Mặc định: ném lại lỗi bất đồng bộ (trình duyệt báo như lỗi thường) mà không dừng khung hình. */
const rethrowLater = (error: unknown): void => { queueMicrotask(() => { throw error; }); };

/** Chạy một khung trên ảnh chụp danh sách; task đã gỡ giữa khung (dead) bị bỏ qua; vòng lặp chỉ số, không tạo iterator. */
function runAll(list: readonly Entry[], dt: number, now: number, onError: (error: unknown) => void): void {
  for (let i = 0; i < list.length; i += 1) {
    const e = list.at(i);
    if (!e || e.dead) continue;
    try { e.task(dt, now); } catch (error) { onError(error); }
  }
}

/** Tạo vòng khung hình; rAF/cAF/onError tiêm vào được để test. */
export function createFrameLoop(
  raf: (cb: FrameRequestCallback) => number = (cb) => requestAnimationFrame(cb),
  caf: (id: number) => void = (id) => { cancelAnimationFrame(id); },
  onError: (error: unknown) => void = rethrowLater,
): FrameLoop {
  let entries: Entry[] = [];
  let handle: number | null = null;
  let ticking = false; // đang trong tick: add() không được xin thêm rAF (tránh hai chuỗi rAF)
  let last: number | null = null;
  const schedule = (): void => { if (handle === null && !ticking) handle = raf(tick); };
  function tick(now: number): void {
    handle = null;
    ticking = true;
    const dt = last === null ? 0 : Math.min(MAX_DT_MS, now - last);
    last = now;
    runAll(entries, dt, now, onError); // ảnh chụp: task thêm trong khung này chạy từ khung sau
    ticking = false;
    if (entries.length > 0) schedule();
  }
  return {
    add(task, priority = 0) {
      const entry: Entry = { task, priority, dead: false };
      if (entries.length === 0 && handle === null && !ticking) last = null; // khởi động lại từ rảnh: khung đầu dt = 0
      entries = [...entries, entry].sort((a, b) => b.priority - a.priority); // chỉ sắp khi thêm/gỡ, không mỗi khung
      schedule();
      return () => {
        if (entry.dead) return;
        entry.dead = true;
        entries = entries.filter((e) => e !== entry);
        if (entries.length === 0 && handle !== null) { caf(handle); handle = null; }
      };
    },
    get running() { return handle !== null || ticking; },
    size: () => entries.length,
  };
}

let shared: FrameLoop | null = null;

/** Vòng khung hình duy nhất của app (tạo lười khi lần đầu cần). */
export function sharedFrameLoop(): FrameLoop {
  shared ??= createFrameLoop();
  return shared;
}
