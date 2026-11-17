/**
 * @file 05-source/frontend/app-classroom/src/features/delight/chapy-motion.ts
 * @purpose Chuyển động của Chapy: đi tới điểm bằng CSS transition trên transform (luồng tổng hợp — KHÔNG có vòng rAF chạy mãi như bản studio), thời gian = quãng đường / (tốc độ nền × hệ số hành động × tốc độ quản trị), quay mặt theo hướng đi; "đạo diễn" đổi hành động theo nhịp quản trị đặt (đi xong → đứng làm việc khác); mọi hẹn giờ thuộc Scope
 * @exports speedMul, Motion, createMotion
 * @reuses engine-kit (Scope), chapy-model (moveFactor, nextTarget, pickAction, ChapyAction, MascotConfig)
 * @standards PERFORMANCE §4 (chỉ transform, không rAF liên tục), rule 4 (dọn sạch), rule 1 (quyết định trước khi diễn)
 * @change openspec/changes/add-mascot-studio
 */
import type { Rng } from "@classplay/contracts";
import type { Scope } from "@classplay/engine-kit";
import { moveFactor, nextTarget, pickAction, type ChapyAction, type MascotConfig } from "./chapy-model";

const SPEEDS: ReadonlyMap<string, number> = new Map([["slow", 0.7], ["normal", 1], ["fast", 1.4]]);
/** Hệ số tốc độ theo cài đặt quản trị (dùng cho cả bước đi và nhịp hoạt ảnh). */
export const speedMul = (s: MascotConfig["speed"]): number => SPEEDS.get(s) ?? 1;
const BASE_PX_S = 58;
const RIGHT_GUARD = 96; // chừa nút chat nổi bên phải
const MS = 1000;

/** Bộ chuyển động. */
export interface Motion {
  /** Bắt đầu hành động (đi được → đi tới điểm mới rồi gọi onArrive). */
  play(action: ChapyAction): void;
  /** Dừng mọi bước đi / nhịp đạo diễn. */
  stop(): void;
  /** Bật nhịp đạo diễn (mỗi `actionSeconds` chọn hành động khác). */
  direct(): void;
}

/** Tạo bộ chuyển động cho `root`; `onAction` = vẽ hành động mới. */
export function createMotion(scope: Scope, target: HTMLElement, o: { readonly cfg: MascotConfig; readonly rng: Rng; readonly still: boolean; readonly onAction: (a: ChapyAction) => void; readonly current: () => ChapyAction }): Motion {
  const root = target; // biến cục bộ (không gán thuộc tính trên tham số)
  let ratio = 0;
  let walk: Scope | null = null;
  let director: Scope | null = null;
  const mul = speedMul(o.cfg.speed);
  const travel = (): number => Math.max(0, innerWidth - root.offsetWidth - RIGHT_GUARD);
  const moveTo = (r: number, factor: number): number => {
    const from = travel() * ratio;
    const to = travel() * r;
    const ms = o.still || factor === 0 ? 0 : (Math.abs(to - from) / (BASE_PX_S * factor * mul)) * MS;
    root.dataset["dir"] = to < from ? "left" : "right";
    root.dataset["side"] = to > innerWidth / 2 ? "right" : "left"; // bong bóng mở về phía còn chỗ
    root.style.setProperty("--dl-dur", `${(ms / MS).toFixed(2)}s`);
    root.style.transform = `translate3d(${String(Math.round(to))}px,0,0)`;
    ratio = r;
    return ms;
  };
  const stopWalk = (): void => { walk?.dispose(); walk = null; root.dataset["moving"] = "no"; };
  const next = (): void => { o.onAction(pickAction(o.current(), o.rng, o.cfg.roam)); };
  return {
    play(action) {
      stopWalk();
      const factor = moveFactor(action);
      if (factor === 0 || o.still || !o.cfg.roam) return;
      const w = scope.child();
      walk = w;
      root.dataset["moving"] = "yes";
      w.timeout(() => { stopWalk(); if (o.cfg.auto) next(); }, moveTo(nextTarget(ratio, o.rng), factor)); // tới nơi → đứng làm việc khác
    },
    stop() { stopWalk(); director?.dispose(); director = null; },
    direct() {
      director?.dispose();
      if (!o.cfg.auto || o.still) { director = null; return; }
      const d = scope.child();
      director = d;
      d.interval(() => { if (!document.hidden && walk === null) next(); }, o.cfg.actionSeconds * MS); // đang đi thì để đi cho xong
    },
  };
}
