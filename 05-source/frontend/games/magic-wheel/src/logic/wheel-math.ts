/**
 * @file 05-source/frontend/games/magic-wheel/src/logic/wheel-math.ts
 * @purpose Toán thuần của vòng quay: góc mỗi ô, ô nằm dưới kim, góc dừng trong ô đã quyết định (chừa lề cho vượt đà), chọn ≤ 12 ô hiển thị
 * @exports sliceAngle, sliceAt, landingRotation, settleOvershoot, pickSlices
 * @reuses contracts (Rng)
 * @standards rule 1 (kết quả quyết định trước; hình chỉ diễn tới đó), ALG-01 (Rng tiêm vào), CC-04
 * @change openspec/changes/game-magic-wheel
 */
import type { Rng } from "@classplay/contracts";

const FULL = 360;
/** Lề an toàn hai bên ô (tỉ lệ bề rộng ô): kim không bao giờ dừng sát vạch. */
const MARGIN = 0.15;
const OVERSHOOT_RATIO = 0.1;
const OVERSHOOT_MAX_DEG = 4;

/** Số dư luôn dương. */
const mod = (x: number, m: number): number => ((x % m) + m) % m;

/** Góc của một ô (độ). */
export const sliceAngle = (n: number): number => FULL / n;

/**
 * Ô nằm dưới kim (kim ở đỉnh). Ô i chiếm góc [i·a, (i+1)·a) tính theo chiều kim đồng hồ từ đỉnh;
 * đĩa quay `rotationDeg` theo chiều kim đồng hồ thì kim đọc góc (-rotation) mod 360.
 */
export function sliceAt(rotationDeg: number, n: number): number {
  return Math.min(n - 1, Math.floor(mod(-rotationDeg, FULL) / sliceAngle(n)));
}

/** Góc vượt đà khi dừng (≤ 10% bề rộng ô, nên vẫn trong lề an toàn). */
export function settleOvershoot(n: number): number {
  return Math.min(OVERSHOOT_MAX_DEG, sliceAngle(n) * OVERSHOOT_RATIO);
}

/** Góc dừng > from + (turns−1) vòng, kim chỉ vào ô `index`; `jitter` ∈ [0,1) chọn vị trí trong ô (chỉ để đẹp, không đổi kết quả). */
export function landingRotation(fromDeg: number, index: number, n: number, o: { readonly turns: number; readonly jitter: number }): number {
  const a = sliceAngle(n);
  const theta = index * a + a * (MARGIN + (1 - 2 * MARGIN) * o.jitter);
  const base = fromDeg + FULL * o.turns;
  return base + mod(-theta - base, FULL);
}

/** Ô hiển thị: lớp ≤ max giữ nguyên; lớp đông hơn hiện học sinh được chọn + (max−1) bạn khác chọn ngẫu nhiên (kết quả đã quyết định trên cả lớp). */
export function pickSlices<T>(all: readonly T[], chosen: number, max: number, rng: Rng): { readonly slices: readonly T[]; readonly index: number } {
  if (all.length <= max) return { slices: all, index: chosen };
  const item = all.at(chosen);
  if (item === undefined) return { slices: all.slice(0, max), index: 0 };
  const pool = all.filter((_, k) => k !== chosen);
  const picked: T[] = [];
  while (picked.length < max - 1) {
    const [x] = pool.splice(rng.int(pool.length), 1);
    if (x !== undefined) picked.push(x);
  }
  const index = rng.int(max);
  picked.splice(index, 0, item);
  return { slices: picked, index };
}
