/**
 * @file 05-source/frontend/engine-kit/src/quality/frame-sampler.ts
 * @purpose Ring buffer thời gian khung (mặc định 120 mẫu) + p95 bằng quickselect trên mảng nháp cố định — không cấp phát mỗi lần đo
 * @exports FrameSampler, createFrameSampler
 * @reuses quality/quickselect
 * @standards ALG-13, ALG-12
 * @change openspec/changes/engine-core
 */
import { quickselect } from "./quickselect";

/** Bộ lấy mẫu thời gian khung. */
export interface FrameSampler {
  push(dtMs: number): void;
  /** Phân vị 95 của các mẫu hiện có (0 khi chưa có mẫu). */
  p95(): number;
  count(): number;
  reset(): void;
}

const P95 = 0.95;

/** Tạo bộ lấy mẫu với `size` ô. */
export function createFrameSampler(size = 120): FrameSampler {
  const ring = new Float32Array(size);
  const scratch = new Float32Array(size);
  let next = 0;
  let filled = 0;
  return {
    push(dt) {
      ring.fill(dt, next, next + 1);
      next = (next + 1) % size;
      filled = Math.min(filled + 1, size);
    },
    p95() {
      if (filled === 0) return 0;
      scratch.set(ring); // sao chép cả mảng cố định: không tạo view mới mỗi lần đo; chỉ xét `filled` phần tử đầu
      return quickselect(scratch, filled, Math.min(filled - 1, Math.floor(filled * P95)));
    },
    count: () => filled,
    reset() { next = 0; filled = 0; },
  };
}
