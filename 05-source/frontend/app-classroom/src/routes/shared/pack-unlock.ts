/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/pack-unlock.ts
 * @purpose Trạng thái mở khoá nội dung HSK 3+ phía trình duyệt (CHỈ để hiển thị khoá / nút Mở khoá — máy chủ mới là nơi quyết định): khách = chưa mở; học viên = hỏi /api/billing/access (nạp lười); đổi trạng thái (đăng nhập, vừa thanh toán, được bật miễn phí) → báo zh-store bỏ bộ đệm gói để tải lại bản đầy đủ
 * @exports useUnlocked, refreshUnlock, onUnlockChange
 * @reuses app/account (useAccount), @classplay/api-client (getMyAccess, nạp lười)
 * @standards SEC-04 (không tin trình duyệt), rule 4 (gỡ người nghe), ADR-0019
 * @change openspec/changes/add-paywall
 */
import { useEffect, useSyncExternalStore } from "react";
import { useAccount } from "../../app/account";
import { useSaleOpen } from "../../app/sale-open";

let unlocked = false;
let checkedFor: string | null = null;
const listeners = new Set<() => void>();
const changeHooks = new Set<() => void>();
const subscribe = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const api = () => import("../../app/api-zone");

const set = (v: boolean): void => {
  if (v === unlocked) return;
  unlocked = v;
  for (const h of changeHooks) h();
  for (const l of listeners) l();
};

/** Đăng ký việc cần làm khi trạng thái mở khoá đổi (zh-store bỏ bộ đệm gói). */
export function onUnlockChange(fn: () => void): () => void {
  changeHooks.add(fn);
  return () => { changeHooks.delete(fn); };
}

/** Hỏi lại máy chủ (gọi sau khi thanh toán xong). `who` = "guest" hoặc tên tài khoản (đổi người → hỏi lại). */
export async function refreshUnlock(who = checkedFor ?? "learner"): Promise<void> {
  checkedFor = who;
  if (who === "guest") { set(false); return; }
  const r = await api().then((m) => m.getMyAccess()).catch(() => null);
  set(r?.ok === true && r.value.unlocked);
}

/** Tài khoản có thực sự đang sở hữu gói mở khoá còn hạn không (không tính chế độ miễn phí toàn trang `!sale`). */
export function useHasPaidPlan(): boolean {
  const a = useAccount();
  const who = a.kind === "learner" ? a.googleName : a.kind === "guest" ? "guest" : null;
  useEffect(() => { if (who !== null && who !== checkedFor) void refreshUnlock(who); }, [who]);
  return useSyncExternalStore(subscribe, () => unlocked, () => false);
}

/** Đã mở khoá HSK 3+ chưa (vẽ lại khi đổi). */
export function useUnlocked(): boolean {
  const bought = useHasPaidPlan();
  const sale = useSaleOpen();
  return bought || !sale; // chưa bán gói → ai cũng mở (khách cũng vậy; máy chủ trả đủ gói)
}
