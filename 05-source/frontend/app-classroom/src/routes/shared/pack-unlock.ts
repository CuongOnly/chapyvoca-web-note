/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/pack-unlock.ts
 * @purpose Trạng thái mở khoá nội dung HSK 3+ phía trình duyệt (CHỈ để hiển thị khoá / nút Mở khoá — máy chủ mới là nơi quyết định): khách = chưa mở; học viên = hỏi /api/billing/access (nạp lười), hỏi lại khi quay lại tab (≥ 5 phút) để gói hết hạn khoá ngay; tách "mở vì chưa bán gói" khỏi "đã mua gói / được miễn phí" (chỉ cái sau bỏ qua khoá tiến độ); đổi trạng thái → báo zh-store bỏ bộ đệm gói
 * @exports useUnlocked, useHasPaidPlan, useAccessKnown, useKeptLevels, refreshUnlock, onUnlockChange
 * @reuses app/account (useAccount), app/sale-open (useSaleOpen), @classplay/api-client (getMyAccess, nạp lười)
 * @standards SEC-04 (không tin trình duyệt), rule 4 (gỡ người nghe), ADR-0019
 * @change openspec/changes/fix-unlock-gate, openspec/changes/add-kept-levels
 */
import { useEffect, useSyncExternalStore } from "react";
import { useAccount } from "../../app/account";
import { useSaleOpen } from "../../app/sale-open";

const RECHECK_MS = 5 * 60 * 1000;

let unlocked = false; // máy chủ trả đủ gói (gói còn hạn, miễn phí, hoặc chưa mở bán)
let paid = false; // gói còn hạn hoặc tài khoản được quản trị cho miễn phí
let kept: readonly string[] = []; // cấp đã giữ vĩnh viễn (học xong 100% khi còn gói)
let known = false; // đã có câu trả lời cho người hiện tại (tránh khoá rồi mở lại với người đã mua)
let checkedFor: string | null = null;
let checkedAt = 0;
let watching = false;
const listeners = new Set<() => void>();
const changeHooks = new Set<() => void>();
const subscribe = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const api = () => import("../../app/api-zone");

const set = (v: boolean, p: boolean, k: readonly string[] = []): void => {
  const wasKnown = known;
  known = true;
  const keptChanged = k.join() !== kept.join();
  if (v === unlocked && p === paid && !keptChanged && wasKnown) return;
  const packsChanged = v !== unlocked || keptChanged; // cấp mới được giữ → tải lại bản đầy đủ
  unlocked = v;
  paid = p;
  kept = k;
  if (packsChanged) for (const h of changeHooks) h();
  for (const l of listeners) l();
};

/** Đăng ký việc cần làm khi trạng thái mở khoá đổi (zh-store bỏ bộ đệm gói). */
export function onUnlockChange(fn: () => void): () => void {
  changeHooks.add(fn);
  return () => { changeHooks.delete(fn); };
}

/** Hỏi lại máy chủ (gọi sau khi thanh toán xong). `who` = "guest" hoặc tên tài khoản (đổi người → hỏi lại). */
export async function refreshUnlock(who = checkedFor ?? "learner"): Promise<void> {
  if (who !== checkedFor) known = false;
  checkedFor = who;
  checkedAt = Date.now();
  if (who === "guest") { set(false, false); return; }
  const r = await api().then((m) => m.getMyAccess()).catch(() => null);
  if (r?.ok === true) set(r.value.unlocked, r.value.active || r.value.free, r.value.keptLevels);
  else set(false, false);
}

/** Quay lại tab sau ≥ 5 phút → hỏi lại (gói hết hạn giữa chừng thì khoá luôn, không đợi tải lại trang). Cài một lần cho cả ứng dụng. */
function watchVisibility(): void {
  if (watching || typeof document === "undefined") return;
  watching = true;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && checkedFor !== null && Date.now() - checkedAt >= RECHECK_MS) void refreshUnlock(checkedFor);
  });
}

/** Tài khoản đang có gói còn hạn hoặc được miễn phí (KHÔNG tính "chưa mở bán gói") — chỉ cái này bỏ qua khoá tiến độ. */
export function useHasPaidPlan(): boolean {
  const a = useAccount();
  const who = a.kind === "learner" ? a.googleName : a.kind === "guest" ? "guest" : null;
  useEffect(() => { watchVisibility(); if (who !== null && who !== checkedFor) void refreshUnlock(who); }, [who]);
  return useSyncExternalStore(subscribe, () => paid, () => false);
}

/** Các cấp đã giữ vĩnh viễn của người hiện tại. */
export function useKeptLevels(): readonly string[] {
  useHasPaidPlan();
  return useSyncExternalStore(subscribe, () => kept, () => kept);
}

/** Đã biết quyền của người hiện tại chưa (khách: biết ngay). */
export function useAccessKnown(): boolean {
  useHasPaidPlan();
  return useSyncExternalStore(subscribe, () => known, () => false);
}

/** Đã mở khoá nội dung HSK 3+ chưa (đã mua / miễn phí / chưa mở bán gói). */
export function useUnlocked(): boolean {
  useHasPaidPlan();
  const bought = useSyncExternalStore(subscribe, () => unlocked, () => false);
  const sale = useSaleOpen();
  return bought || !sale; // chưa bán gói → ai cũng mở (khách cũng vậy; máy chủ trả đủ gói)
}
