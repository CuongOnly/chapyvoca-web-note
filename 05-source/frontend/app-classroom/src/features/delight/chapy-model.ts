/**
 * @file 05-source/frontend/app-classroom/src/features/delight/chapy-model.ts
 * @purpose Logic thuần của linh vật Chapy (theo bản thiết kế mascot studio): 10 hành động (cưỡi rùa, đi bộ, trượt ván = đi được; tung quýt, ngủ, ngâm suối, đọc sách, gặm dưa, nhảy, vẫy tay = đứng yên), cấu hình từ quản trị (chuẩn hoá, giá trị lạ → mặc định), chọn hành động kế tiếp (không lặp, tôn trọng "đi dạo"), chạm → hành động kế, lâu không chạm → ngủ, điểm đến kế tiếp
 * @exports CHAPY_ACTIONS, ChapyAction, moveFactor, MascotConfig, DEFAULT_MASCOT, mascotConfigOf, ChapyState, initialChapy, tapChapy, tickChapy, pickAction, nextTarget, sizeOf
 * @reuses contracts (Rng)
 * @standards CC-01 (thuần, test được), ALG-01 (Rng tiêm vào), rule 1 (quyết định trước, diễn sau)
 * @change openspec/changes/add-mascot-studio
 */
import type { Rng } from "@classplay/contracts";

/** 10 hành động (thứ tự = vòng khi chạm). */
export const CHAPY_ACTIONS = ["wave", "walk", "play", "turtle", "study", "eat", "skate", "dance", "onsen", "sleep"] as const;
/** Một hành động. */
export type ChapyAction = (typeof CHAPY_ACTIONS)[number];

const FACTORS: ReadonlyMap<ChapyAction, number> = new Map([["turtle", 0.75], ["walk", 1.15], ["skate", 2.35]]);
/** Hệ số tốc độ đi (0 = đứng yên) — theo bản thiết kế: rùa 0,75 · đi bộ 1,15 · trượt ván 2,35. */
export const moveFactor = (a: ChapyAction): number => FACTORS.get(a) ?? 0;

/** Cấu hình linh vật (quản trị → cài đặt "mascot.*"). */
export interface MascotConfig {
  readonly enabled: boolean;
  readonly roam: boolean;
  readonly size: "small" | "medium" | "large";
  readonly mobile: "hidden" | "tiny" | "small";
  readonly speed: "slow" | "normal" | "fast";
  readonly palette: "original" | "milktea" | "sakura" | "mocha";
  readonly ground: boolean;
  readonly auto: boolean;
  readonly actionSeconds: number;
  readonly idleSeconds: number;
  readonly greeting: string;
}

/** Mặc định (trùng mặc định trong bộ đăng ký cài đặt). */
export const DEFAULT_MASCOT: MascotConfig = { enabled: true, roam: true, size: "medium", mobile: "small", speed: "normal", palette: "original", ground: true, auto: true, actionSeconds: 8, idleSeconds: 60, greeting: "" };

const pick = <T extends string>(v: unknown, allowed: readonly T[], d: T): T => allowed.find((a) => a === v) ?? d;
const bool = (v: unknown, d: boolean): boolean => (typeof v === "boolean" ? v : d);
const clampInt = (v: unknown, lo: number, hi: number, d: number): number => (typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d);
const MAX_GREETING = 120;

/** Cài đặt trang → cấu hình đã chuẩn hoá (thiếu / lạ → mặc định). */
export function mascotConfigOf(s: Readonly<Record<string, unknown>>): MascotConfig {
  const d = DEFAULT_MASCOT;
  return {
    enabled: bool(s["mascot.enabled"], d.enabled), roam: bool(s["mascot.roam"], d.roam), ground: bool(s["mascot.ground"], d.ground), auto: bool(s["mascot.auto"], d.auto),
    size: pick(s["mascot.size"], ["small", "medium", "large"], d.size), mobile: pick(s["mascot.mobile"], ["hidden", "tiny", "small"], d.mobile),
    speed: pick(s["mascot.speed"], ["slow", "normal", "fast"], d.speed), palette: pick(s["mascot.palette"], ["original", "milktea", "sakura", "mocha"], d.palette),
    actionSeconds: clampInt(s["mascot.actionSeconds"], 4, 60, d.actionSeconds), idleSeconds: clampInt(s["mascot.idleSeconds"], 15, 600, d.idleSeconds),
    greeting: typeof s["mascot.greeting"] === "string" ? s["mascot.greeting"].trim().slice(0, MAX_GREETING) : d.greeting,
  };
}

const SIZES: ReadonlyMap<string, number> = new Map([["small", 88], ["medium", 112], ["large", 140]]);
const PHONE: ReadonlyMap<string, number> = new Map([["hidden", 0], ["tiny", 52], ["small", 64]]);
const DEFAULT_PX = 112;
const PHONE_PX = 64;

/** Cỡ hiển thị (px) theo màn hình: điện thoại nhỏ xinh, 0 = ẩn. */
export function sizeOf(c: MascotConfig, phone: boolean): number {
  return phone ? (PHONE.get(c.mobile) ?? PHONE_PX) : (SIZES.get(c.size) ?? DEFAULT_PX);
}

/** Trạng thái: hành động, số lần chạm liên tiếp, lúc tương tác cuối (ms). */
export interface ChapyState { readonly action: ChapyAction; readonly taps: number; readonly lastActive: number }

/** Đầu tiên: vẫy tay chào. */
export function initialChapy(now: number): ChapyState {
  return { action: "wave", taps: 0, lastActive: now };
}

/** Hành động được phép (không đi dạo → bỏ hành động đi được; "ngủ" chỉ do lâu không chạm). */
const allowed = (roam: boolean): readonly ChapyAction[] => CHAPY_ACTIONS.filter((a) => a !== "sleep" && (roam || moveFactor(a) === 0));

/** Chạm: đang ngủ → dậy vẫy tay; còn lại → hành động kế trong vòng (bỏ qua hành động không được phép). */
export function tapChapy(s: ChapyState, now: number, roam: boolean): ChapyState {
  if (s.action === "sleep") return { action: "wave", taps: 0, lastActive: now };
  const list = allowed(roam);
  const at = list.indexOf(s.action);
  return { action: list.at((at + 1) % list.length) ?? "wave", taps: s.taps + 1, lastActive: now };
}

/** Theo thời gian: quá `idleMs` không chạm → ngủ. */
export function tickChapy(s: ChapyState, now: number, idleMs: number): ChapyState {
  return s.action !== "sleep" && now - s.lastActive >= idleMs ? { action: "sleep", taps: 0, lastActive: s.lastActive } : s;
}

/** Hành động kế do "đạo diễn" chọn: khác hành động hiện tại; vừa đi xong thì ưu tiên đứng làm việc khác. */
export function pickAction(current: ChapyAction, rng: Rng, roam: boolean): ChapyAction {
  const moving = moveFactor(current) > 0;
  const list = allowed(roam).filter((a) => a !== current && (!moving || moveFactor(a) === 0));
  return list.at(rng.int(list.length)) ?? "wave";
}

const EDGE = 0.06; // không đi sát mép (tỉ lệ bề ngang)
const MIN_STEP = 0.2;

/** Điểm đến kế tiếp (tỉ lệ 0..1 bề ngang đi được), luôn cách vị trí hiện tại ít nhất 20 %. */
export function nextTarget(current: number, rng: Rng): number {
  const span = 1 - EDGE * 2;
  const raw = EDGE + rng.next() * span;
  return Math.abs(raw - current) < MIN_STEP ? EDGE + ((raw - EDGE + span / 2) % span) : raw;
}
