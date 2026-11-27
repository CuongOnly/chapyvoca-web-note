/**
 * @file 05-source/frontend/app-classroom/src/routes/shared/buy-plan-button.tsx
 * @purpose MỘT nút "Mở full 100%" dùng chung (chỗ khoá, màn che, lời Chapy trêu, thanh đầu trang) → trang Mua gói cũ /mua-goi (chọn gói → QR SePay); ẩn khi chưa mở bán gói hoặc học viên đã có gói còn hạn
 * @exports BuyPlanButton
 * @reuses app/router (navigate), app/sale-open (useSaleOpen), shared/pack-unlock (useHasPaidPlan)
 * @standards UX-01 (một hành động), MOB (≥ 48 px), ADR-0019 (máy chủ quyết định quyền)
 * @change openspec/changes/add-quick-plans
 */
import type { ReactNode } from "react";
import { navigate } from "../../app/router";
import { useSaleOpen } from "../../app/sale-open";
import { useHasPaidPlan } from "./pack-unlock";

/** Nút sang trang Mua gói; `label` đã dịch ở nơi gọi. */
export function BuyPlanButton({ label, className = "hm-play ln-lock__go", testId }: { readonly label: string; readonly className?: string; readonly testId: string }): ReactNode {
  const sale = useSaleOpen();
  const paid = useHasPaidPlan();
  if (!sale || paid) return null;
  return <button type="button" className={className} onClick={() => { navigate("/mua-goi"); }} data-testid={testId}>{label}</button>;
}
