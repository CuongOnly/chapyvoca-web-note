/**
 * @file 05-source/frontend/app-classroom/src/features/delight/chapy-motion.ts
 * @purpose Chuyển động của Chapy: đi tới điểm mới bằng CSS transition trên transform (luồng tổng hợp — không có vòng rAF chạy mãi), thời gian = quãng đường / (tốc độ nền × hệ số kiểu đi × tốc độ quản trị × hệ số chạy nhanh), quay mặt theo hướng đi; dừng ngay tại chỗ đang đứng (đọc transform hiện tại một lần); mọi hẹn giờ thuộc Scope
 * @exports speedMul, Motion, createMotion
 * @reuses engine-kit (Scope), chapy-model (nextTarget, MascotConfig)
 * @standards PERFORMANCE §4 (chỉ transform, không rAF liên tục), rule 4 (dọn sạch)
 * @change openspec/changes/add-mascot-studio, openspec/changes/update-mascot-taps
 */
import type { Rng } from "@classplay/contracts";
import type { Scope } from "@classplay/engine-kit";
import { nextTarget, type MascotConfig } from "./chapy-model";

const SPEEDS: ReadonlyMap<string, number> = new Map([["slow", 0.7], ["normal", 1], ["fast", 1.4]]);
/** Hệ số tốc độ theo cài đặt quản trị (dùng cho cả bước đi và nhịp hoạt ảnh). */
export const speedMul = (s: MascotConfig["speed"]): number => SPEEDS.get(s) ?? 1;
const BASE_PX_S = 58;
const RIGHT_GUARD = 96; // chừa nút chat nổi bên phải
const MS = 1000;

/** Bộ chuyển động. */
export interface Motion {
  /** Đi tới một điểm mới với hệ số tốc độ `factor` (> 0); tới nơi → `onArrive`. */
  walk(factor: number, onArrive: () => void): void;
  /** Dừng ngay tại chỗ đang đứng (huỷ bước đi đang dở). */
  halt(): void;
}

/** Vị trí ngang hiện tại (px) đọc từ transform đang hiển thị (giữa chừng transition). */
function currentX(el: HTMLElement): number {
  const t = getComputedStyle(el).transform;
  return t && t !== "none" ? new DOMMatrixReadOnly(t).m41 : 0;
}

/** Tạo bộ chuyển động cho `target`. */
export function createMotion(scope: Scope, target: HTMLElement, o: { readonly cfg: MascotConfig; readonly rng: Rng }): Motion {
  const root = target; // biến cục bộ (không gán thuộc tính trên tham số)
  let ratio = 0;
  let step: Scope | null = null;
  const mul = speedMul(o.cfg.speed);
  const travel = (): number => Math.max(1, innerWidth - root.offsetWidth - RIGHT_GUARD);
  const place = (px: number, ms: number): void => {
    root.style.setProperty("--dl-dur", `${(ms / MS).toFixed(2)}s`);
    root.style.transform = `translate3d(${String(Math.round(px))}px,0,0)`;
  };
  const halt = (): void => {
    if (step === null) return;
    step.dispose();
    step = null;
    root.dataset["moving"] = "no";
    const x = currentX(root);
    ratio = Math.min(1, Math.max(0, x / travel()));
    place(x, 0);
  };
  return {
    walk(factor, onArrive) {
      halt();
      const r = nextTarget(ratio, o.rng);
      const from = travel() * ratio;
      const to = travel() * r;
      const ms = (Math.abs(to - from) / (BASE_PX_S * factor * mul)) * MS;
      root.dataset["dir"] = to < from ? "left" : "right";
      root.dataset["side"] = to > innerWidth / 2 ? "right" : "left"; // bong bóng mở về phía còn chỗ
      root.dataset["moving"] = "yes";
      place(to, ms);
      ratio = r;
      const s = scope.child();
      step = s;
      s.timeout(() => { step = null; root.dataset["moving"] = "no"; onArrive(); }, ms);
    },
    halt,
  };
}
