/**
 * @file 05-source/frontend/app-classroom/src/features/delight/chapy-model.ts
 * @purpose Máy trạng thái của linh vật Chapy chạy quanh trang (thuần, test được): đi dạo ↔ đứng; chạm 1 → nói (bong bóng), 2 → cáu, 3 → khóc, 4 → về tổ ngủ; 60 s không chạm → về tổ ngủ; chạm khi đang ngủ → thức dậy, đếm lại từ đầu; chọn điểm đến kế tiếp bằng Rng truyền vào
 * @exports ChapyMood, ChapyState, CHAPY_IDLE_MS, initialChapy, tapChapy, tickChapy, nextTarget
 * @reuses contracts (Rng)
 * @standards rule "decide first, animate after" (trạng thái quyết ở đây, chapy.ts chỉ vẽ), ALG (Rng truyền vào), CC (thuần)
 * @change openspec/changes/add-delight-effects
 */
import type { Rng } from "@classplay/contracts";

/** Tâm trạng/tư thế của Chapy. */
export type ChapyMood = "walk" | "talk" | "angry" | "cry" | "sleep";
/** Trạng thái: tâm trạng, số lần chạm liên tiếp, lúc tương tác cuối (ms). */
export interface ChapyState { readonly mood: ChapyMood; readonly taps: number; readonly lastActive: number }

/** Không ai chạm trong 60 s → về tổ nghỉ. */
export const CHAPY_IDLE_MS = 60_000;
const MOOD_BY_TAP: readonly ChapyMood[] = ["walk", "talk", "angry", "cry", "sleep"];
const REST_TAP = MOOD_BY_TAP.length - 1;
const EDGE = 0.08; // không đi sát mép (tỉ lệ bề ngang)

/** Trạng thái đầu: đang đi dạo. */
export function initialChapy(now: number): ChapyState {
  return { mood: "walk", taps: 0, lastActive: now };
}

/** Một lần chạm: đang ngủ → thức dậy đi dạo; còn lại tăng số lần chạm và đổi tâm trạng theo bậc. */
export function tapChapy(s: ChapyState, now: number): ChapyState {
  if (s.mood === "sleep") return { mood: "walk", taps: 0, lastActive: now };
  const taps = Math.min(s.taps + 1, REST_TAP);
  return { mood: MOOD_BY_TAP.at(taps) ?? "sleep", taps, lastActive: now };
}

/** Theo thời gian: quá 60 s không chạm → ngủ ở tổ. */
export function tickChapy(s: ChapyState, now: number): ChapyState {
  if (s.mood !== "sleep" && now - s.lastActive >= CHAPY_IDLE_MS) return { mood: "sleep", taps: 0, lastActive: s.lastActive };
  return s;
}

/** Điểm đến kế tiếp (tỉ lệ 0..1 bề ngang màn hình), luôn cách vị trí hiện tại ít nhất 20 %. */
export function nextTarget(current: number, rng: Rng): number {
  const span = 1 - EDGE * 2;
  const MIN_STEP = 0.2;
  const raw = EDGE + rng.next() * span;
  return Math.abs(raw - current) < MIN_STEP ? EDGE + ((raw - EDGE + span / 2) % span) : raw;
}
