/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/level-gate.ts
 * @purpose Học lên theo tiến độ (add-launch-access, owner 2026-11-19): % hoàn thành một cấp = mục đã học (từ vựng bộ mẫu + mẫu câu + ngữ pháp của cấp, theo dải id trong manifest — không nạp gói) / tổng mục của cấp; HSK 4+ cần cấp trước ≥ N% (N = cài đặt "learning.unlockPercent", 0 = tắt) — luật dùng chung ở @classplay/domain
 * @exports levelPercent, levelItemCount, useLevelGate, LevelGate, LevelAccess, useLevelAccess, useLevelCount
 * @reuses @classplay/domain (isLevelReachable, previousLevelOf, isLearned, isLockedLevel), learn/corner-progress (useCornerProgress), shared/zh-store (zhPacks, useLoad), shared/pack-unlock, app/site-settings-context
 * @standards ALG-10 (đếm một lần), CC-01 (phần đếm thuần, có test)
 * @change openspec/changes/add-launch-access, openspec/changes/fix-unlock-gate
 */
import { DEFAULT_UNLOCK_PERCENT, isLearned, isLevelReachable, isLockedLevel, previousLevelOf, UNLOCK_MODES, type SrsProgress, type UnlockMode } from "@classplay/domain";
import type { LearnKind, ZhManifest } from "@classplay/schemas";
import { useMemo } from "react";
import { useAccount, usePreferredLevel } from "../../app/account";
import { useSiteSettings } from "../../app/site-settings-context";
import { useCornerProgress } from "../learn/corner-progress";
import { useAccessKnown, useHasPaidPlan, useKeptLevels, useUnlocked } from "./pack-unlock";
import { useLoad, zhPacks } from "./zh-store";

type ProgressByKind = ReadonlyMap<LearnKind, ReadonlyMap<number, SrsProgress>>;
const DECK = "tu_vung_mau";
const PERCENT = 100;

/** Gói tính vào tiến độ của cấp: loại gói → loại tiến độ. */
const KINDS: readonly (readonly [string, LearnKind])[] = [["vocab-index", "vocab"], ["sentences", "sentence"], ["grammar", "grammar"]];

type Pack = ZhManifest["packs"][number];

/** Gói tính vào tiến độ của cấp (bộ từ vựng mẫu, mẫu câu, ngữ pháp có dải id). */
const counts = (p: Pack, packKind: string, level: string): boolean =>
  p.kind === packKind && p.level === level && (packKind !== "vocab-index" || p.deck === DECK) && p.minId !== undefined && p.maxId !== undefined;

/** Số mục đã học rơi vào dải id. */
function learnedIn(progress: ReadonlyMap<number, SrsProgress> | undefined, minId: number, maxId: number): number {
  let n = 0;
  for (const [id, prog] of progress ?? new Map<number, SrsProgress>()) if (id >= minId && id <= maxId && isLearned(prog)) n += 1;
  return n;
}

/** % hoàn thành một cấp (thuần, để test; làm tròn xuống). */
export function levelPercent(m: ZhManifest, level: string, all: ProgressByKind): number {
  let total = 0;
  let learned = 0;
  for (const [packKind, kind] of KINDS) {
    for (const p of m.packs.filter((x) => counts(x, packKind, level))) {
      total += p.count;
      learned += learnedIn(all.get(kind), p.minId ?? 0, p.maxId ?? -1);
    }
  }
  return total === 0 ? 0 : Math.floor((learned * PERCENT) / total);
}

/** Bộ đệm % theo (manifest, tiến độ) dùng chung mọi nơi gọi cổng — tiến độ mới là đối tượng mới nên tự làm mới. */
const percentCaches = new WeakMap<ProgressByKind, { readonly m: ZhManifest; readonly map: Map<string, number> }>();
function percentCacheOf(m: ZhManifest | null, all: ProgressByKind | null): Map<string, number> {
  if (!m || !all) return new Map();
  const hit = percentCaches.get(all);
  if (hit && hit.m === m) return hit.map;
  const map = new Map<string, number>();
  percentCaches.set(all, { m, map });
  return map;
}

/** Cổng học lên. */
export interface LevelGate {
  /** % cần đạt ở cấp/chủ đề trước (0 = tắt). */
  readonly need: number;
  /** Đã đủ dữ liệu để quyết định (tiến độ + quyền đã tải; cổng tắt → luôn true). */
  readonly ready: boolean;
  /** Chế độ mở khoá đang bật. */
  readonly mode: UnlockMode;
  /** Đã mua gói mở full 100% (bỏ qua khoá tiến độ). */
  readonly paidBypass: boolean;
  /** Học được cấp này chưa (chưa tải xong tiến độ → coi như được, tránh khoá nhầm). */
  readonly reachable: (level: string) => boolean;
  /** % đã xong của một cấp (chỉ đúng khi ready). */
  readonly percent: (level: string) => number;
  /** Cấp phải học trước + % đã xong của nó (null = luôn mở). */
  readonly before: (level: string) => { readonly level: string; readonly done: number } | null;
}

/** Cổng học lên theo tiến độ hiện tại + trình độ học viên đã chọn + trạng thái mua gói + cấu hình quản trị. */
export function useLevelGate(): LevelGate {
  const settings = useSiteSettings();
  const rawMode = settings["learning.unlockMode"];
  const mode: UnlockMode = UNLOCK_MODES.find((x) => x === rawMode) ?? "progressive_or_paid";
  const raw = settings["learning.unlockPercent"];
  const need = typeof raw === "number" ? raw : DEFAULT_UNLOCK_PERCENT;
  const paidBypass = useHasPaidPlan();
  const known = useAccessKnown();
  const account = useAccount();
  const preferred = usePreferredLevel();
  const startLevel = account.kind === "learner" && account.profile ? account.profile.hskLevel : preferred;
  const all = useCornerProgress();
  const manifest = useLoad("manifest", () => zhPacks().manifest());
  const m = manifest.state === "ready" ? manifest.value : null;
  return useMemo<LevelGate>(() => {
    const cache = percentCacheOf(m, all);
    const done = (level: string): number => {
      if (!m || !all) return PERCENT;
      const hit = cache.get(level) ?? levelPercent(m, level, all);
      cache.set(level, hit);
      return hit;
    };
    const ready = mode === "free" || need <= 0 || (m !== null && all !== null && known);
    return {
      need,
      ready,
      mode,
      paidBypass,
      reachable: (level) => !ready || isLevelReachable(level, done, need, { startLevel, mode, paidBypass }),
      percent: done,
      before: (level) => { const prev = previousLevelOf(level, startLevel, mode); return prev ? { level: prev, done: done(prev) } : null; },
    };
  }, [need, mode, paidBypass, known, startLevel, m, all]);
}

/** Quyền xem một cấp: đang tải / mở / khoá trả phí (máy chủ chỉ gửi bản xem trước) / khoá tiến độ (chưa học xong cấp trước). */
export type LevelAccess = "loading" | "open" | "paid" | "progress";

/** Quyền xem cấp `level` cho người đang dùng (khoá tiến độ xét trước; đã mua gói thì không còn khoá nào). */
export function useLevelAccess(level: string): LevelAccess {
  const gate = useLevelGate();
  const unlocked = useUnlocked();
  const kept = useKeptLevels();
  if (!gate.ready) return "loading"; // chưa biết → giữ chỗ, không vẽ cả danh sách rồi co lại
  if (!gate.reachable(level)) return "progress";
  return !unlocked && isLockedLevel(level) && !kept.includes(level) ? "paid" : "open"; // cấp đã giữ vĩnh viễn: mở dù gói hết hạn
}

/** Tổng số mục của một loại gói ở một cấp theo manifest (thuần; bộ từ = gói chỉ mục của bộ đó). */
export function levelItemCount(m: ZhManifest, kind: string, level: string, deck?: string): number {
  let n = 0;
  for (const p of m.packs) if (p.kind === kind && p.level === level && (deck === undefined || p.deck === deck)) n += p.count;
  return n;
}

/** Tổng số mục thật của cấp (không nạp gói; 0 khi manifest chưa sẵn sàng). */
export function useLevelCount(kind: string, level: string, deck?: string): number {
  const manifest = useLoad("manifest", () => zhPacks().manifest());
  return manifest.state === "ready" ? levelItemCount(manifest.value, kind, level, deck) : 0;
}
