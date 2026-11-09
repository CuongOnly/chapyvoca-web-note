/**
 * @file 05-source/frontend/app-classroom/src/app/learner.ts
 * @purpose Kho người tự học dùng chung cả app (IndexedDB `classplay-learner`; trình duyệt chặn IndexedDB → bộ nhớ) + MỘT bộ đệm số liệu tổng dùng chung (đọc lại một lần mỗi lần dữ liệu đổi, không mỗi thành phần một lần); khoá ngày địa phương; ghi XP (chỉ cộng, kẹp trần)
 * @exports learner, todayKey, useLearnerTotals, awardXp, notifyLearner, LearnerStats, XP_EVENT
 * @reuses storage (createDexieLearnerRepo, createMemoryLearnerRepo, LearnerTotals), domain (streakDays), schemas (MAX_ACTIVITY_XP)
 * @standards rule 6 (XP ≥ 0), SEC-12 (không S1), ALG-10 (không quét lại theo từng thành phần), CC-05, ADR-0015
 * @change openspec/changes/zh-learning
 */
import { streakDays } from "@classplay/domain";
import { MAX_ACTIVITY_XP, type ActivityRow } from "@classplay/schemas";
import { createDexieLearnerRepo, createMemoryLearnerRepo, type LearnerRepo, type LearnerTotals } from "@classplay/storage";
import { useSyncExternalStore } from "react";

/** Số liệu tổng + chuỗi ngày. */
export type LearnerStats = LearnerTotals & { readonly streak: number };

let repo: LearnerRepo | null = null;
let stats: LearnerStats | null = null;
let loading = false;
let stale = false;
const listeners = new Set<() => void>();

/** Kho người học (tạo khi cần; không có IndexedDB → bộ nhớ). */
export function learner(): LearnerRepo {
  repo ??= typeof indexedDB === "undefined" ? createMemoryLearnerRepo() : createDexieLearnerRepo();
  return repo;
}

/** Khoá ngày "YYYY-MM-DD" theo giờ máy. */
export function todayKey(now: Date = new Date()): string {
  const pad = (n: number): string => String(n).padStart(2, "0");
  return `${String(now.getFullYear())}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Đọc lại số liệu MỘT lần (gộp các yêu cầu chồng nhau) rồi báo mọi người nghe. */
function refresh(): void {
  if (loading) { stale = true; return; }
  loading = true;
  void learner().totals().then((t) => { stats = { ...t, streak: streakDays(t.days, todayKey()) }; }, () => undefined).finally(() => {
    loading = false;
    for (const l of listeners) l();
    if (stale) { stale = false; refresh(); }
  });
}

/** Báo dữ liệu đã đổi (đọc lại số liệu một lần). */
export function notifyLearner(): void {
  refresh();
}

/** Sự kiện cửa sổ khi vừa ghi XP (app/xp-sync nghe để gửi lên tài khoản). */
export const XP_EVENT = "classplay:xp";

/** Ghi một hoạt động có XP (kẹp 0..trần) rồi báo cập nhật; lỗi lưu trữ không làm vỡ trang. */
export async function awardXp(kind: ActivityRow["kind"], detail: string, xp: number): Promise<boolean> {
  const now = new Date();
  const safe = Math.min(MAX_ACTIVITY_XP, Math.max(0, Math.round(xp)));
  const r = await learner().logActivity({ at: now.getTime(), day: todayKey(now), kind, detail: detail.slice(0, 200), xp: safe }).catch(() => null);
  notifyLearner();
  if (typeof dispatchEvent === "function") dispatchEvent(new Event(XP_EVENT)); // tài khoản Google (nếu có) gửi XP lên — xem app/xp-sync
  return r?.ok ?? false;
}

/** Đăng ký nghe; người nghe đầu tiên kích hoạt lần đọc đầu. */
function subscribe(l: () => void): () => void {
  listeners.add(l);
  if (!stats && !loading) refresh();
  return () => { listeners.delete(l); };
}

/** Số liệu tổng (null khi chưa đọc xong; prerender luôn null). */
export function useLearnerTotals(): LearnerStats | null {
  return useSyncExternalStore(subscribe, () => stats, () => null);
}
