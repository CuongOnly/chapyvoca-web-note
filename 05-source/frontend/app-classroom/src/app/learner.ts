/**
 * @file 05-source/frontend/app-classroom/src/app/learner.ts
 * @purpose Kho người tự học dùng chung cả app (IndexedDB `classplay-learner`; trình duyệt chặn IndexedDB → bộ nhớ) + thông báo khi đổi để thẻ học viên/bản đồ tự cập nhật; khoá ngày địa phương; ghi XP (chỉ cộng)
 * @exports learner, todayKey, useLearnerTotals, awardXp, notifyLearner
 * @reuses storage (createDexieLearnerRepo, createMemoryLearnerRepo, LearnerTotals), domain (streakDays)
 * @standards rule 6 (XP ≥ 0), SEC-12 (không S1), ADR-0015
 * @change openspec/changes/zh-learning
 */
import { streakDays } from "@classplay/domain";
import type { ActivityRow } from "@classplay/schemas";
import { createDexieLearnerRepo, createMemoryLearnerRepo, type LearnerRepo, type LearnerTotals } from "@classplay/storage";
import { useEffect, useState } from "react";

let repo: LearnerRepo | null = null;
const listeners = new Set<() => void>();

/** Kho người học (tạo khi cần; không có IndexedDB → bộ nhớ). */
export function learner(): LearnerRepo {
  repo ??= typeof indexedDB === "undefined" ? createMemoryLearnerRepo() : createDexieLearnerRepo();
  return repo;
}

/** Báo các thành phần đang hiển thị số liệu rằng dữ liệu đã đổi. */
export function notifyLearner(): void {
  for (const l of listeners) l();
}

/** Khoá ngày "YYYY-MM-DD" theo giờ máy. */
export function todayKey(now: Date = new Date()): string {
  const pad = (n: number): string => String(n).padStart(2, "0");
  return `${String(now.getFullYear())}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Ghi một hoạt động có XP rồi báo cập nhật. */
export async function awardXp(kind: ActivityRow["kind"], detail: string, xp: number): Promise<void> {
  const now = new Date();
  await learner().logActivity({ at: now.getTime(), day: todayKey(now), kind, detail: detail.slice(0, 200), xp: Math.max(0, Math.round(xp)) });
  notifyLearner();
}

/** Số liệu tổng + chuỗi ngày; null khi chưa đọc xong (prerender: luôn null). */
export function useLearnerTotals(): (LearnerTotals & { readonly streak: number }) | null {
  const [t, setT] = useState<(LearnerTotals & { readonly streak: number }) | null>(null);
  useEffect(() => {
    let live = true;
    const load = (): void => { void learner().totals().then((x) => { if (live) setT({ ...x, streak: streakDays(x.days, todayKey()) }); }); };
    listeners.add(load);
    load();
    return () => { live = false; listeners.delete(load); };
  }, []);
  return t;
}
