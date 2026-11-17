/**
 * @file 05-source/frontend/app-classroom/src/routes/checkout/access-badge.tsx
 * @purpose Quyền dùng của học viên: hook useMyAccess (nạp lười api-client, làm mới theo `version`) + thẻ "Gói đang dùng · còn N ngày (đến hết dd/mm/yyyy)" hoặc "Chưa có gói" kèm nút Mua gói — dùng ở /mua-goi và /ca-nhan
 * @exports useMyAccess, AccessBadge
 * @reuses @classplay/api-client (getMyAccess), app/router, checkout-t, checkout-model
 * @standards UX-01 (một hành động chính), WCAG (role=status, không chỉ dựa màu), ADR-0019 §5
 * @change openspec/changes/add-paywall
 */
import type { MyAccess } from "@classplay/schemas";
import { useEffect, useState, type ReactNode } from "react";
import { navigate } from "../../app/router";
import { useCheckoutT as useT } from "./checkout-t";
import { formatDay } from "./checkout-model";
import "./checkout.css";

const api = () => import("@classplay/api-client");

/** Quyền dùng (null = đang tải / lỗi); `version` đổi → tải lại. */
export function useMyAccess(enabled: boolean, version = 0): MyAccess | null {
  const [access, setAccess] = useState<MyAccess | null>(null);
  useEffect(() => {
    if (!enabled) { setAccess(null); return undefined; }
    const stop = new AbortController();
    void api().then((m) => m.getMyAccess({}, { signal: stop.signal })).then((r) => { if (!stop.signal.aborted && r.ok) setAccess(r.value); }, () => undefined);
    return () => { stop.abort(); };
  }, [enabled, version]);
  return access;
}

/** Thẻ quyền dùng; `buy` = hiện nút Mua gói / Gia hạn. */
export function AccessBadge({ access, buy }: { readonly access: MyAccess | null; readonly buy: boolean }): ReactNode {
  const t = useT();
  if (!access) return null;
  const go = buy ? <button type="button" className="hm-play co-badge__go" onClick={() => { navigate("/mua-goi"); }}>{t(access.active ? "checkout.renew" : "checkout.buy")}</button> : null;
  if (access.free) return <div className="co-badge" role="status" data-testid="access-free"><span>🎁 <strong>{t("checkout.free")}</strong></span></div>;
  if (!access.active || !access.lastDay) {
    return <div className="co-badge co-badge--none" role="status" data-testid="access-none"><span>🔒 {t("checkout.noPlan")}</span>{go}</div>;
  }
  return (
    <div className="co-badge" role="status" data-testid="access-active">
      <span>✅ <strong>{t("checkout.daysLeft", { n: access.daysLeft })}</strong> · {t("checkout.until", { day: formatDay(access.lastDay) })}</span>
      {go}
    </div>
  );
}
