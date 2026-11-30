/**
 * @file 05-source/frontend/app-admin/src/settings/plan-discounts.tsx
 * @purpose Mục "Giá các gói" trong trang cài đặt: mỗi gói hiện giá niêm yết, giá đang bán, ô % giảm (0–99, suy từ hai giá) + xem trước giá mới; Lưu → máy chủ tính giá, kiểm quyền, ghi nhật ký; lỗi hiện tại chỗ, các gói khác không đổi
 * @exports PlanDiscounts, percentOf, previewPrice
 * @reuses api-client (getBillingPlans, adminSetPlanDiscount, toUserMessageKey), i18n/t
 * @standards SEC-04 (máy chủ tính giá — đây chỉ xem trước), UX-01 (một nút Lưu mỗi gói), WCAG (nhãn, role=status/alert), MOB-01/04 (≥ 48 px)
 * @change openspec/changes/admin-configure-plan-discounts
 */
import { adminSetPlanDiscount, getBillingPlans, toUserMessageKey } from "@classplay/api-client";
import type { BillingPlan } from "@classplay/schemas";
import { useEffect, useState, type ReactNode } from "react";
import { t } from "../i18n/t";

const PERCENT = 100;
const MAX_PERCENT = 99;
const VND = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
const money = (n: number): string => `${VND.format(n)} ₫`;

/** % giảm hiện tại suy từ giá niêm yết và giá bán (thuần). */
export function percentOf(plan: Pick<BillingPlan, "priceVnd" | "listPriceVnd">): number {
  return plan.listPriceVnd > 0 ? Math.round((1 - plan.priceVnd / plan.listPriceVnd) * PERCENT) : 0;
}

/** Giá xem trước như máy chủ sẽ tính (thuần). */
export function previewPrice(listPriceVnd: number, percent: number): number {
  return Math.round((listPriceVnd * (PERCENT - percent)) / PERCENT);
}

/** Một dòng gói. */
function PlanRow({ plan, onSaved }: { readonly plan: BillingPlan; readonly onSaved: () => void }): ReactNode {
  const [percent, setPercent] = useState(percentOf(plan));
  const [msg, setMsg] = useState<{ readonly ok: boolean; readonly text: string } | null>(null);
  const valid = Number.isInteger(percent) && percent >= 0 && percent <= MAX_PERCENT;
  const save = (): void => {
    setMsg(null);
    void adminSetPlanDiscount({ body: { code: plan.code, discountPercent: percent } }).then((r) => {
      if (r.ok) { setMsg({ ok: true, text: t("admin.plans.saved", { price: money(r.value.priceVnd) }) }); onSaved(); } else setMsg({ ok: false, text: t(toUserMessageKey(r.error)) });
    });
  };
  return (
    <li className="ad-plan" data-testid={`plan-row-${plan.code}`}>
      <span className="ad-plan__name">{t("admin.plans.months", { n: plan.months })}</span>
      <span className="ad-plan__list">{t("admin.plans.list", { price: money(plan.listPriceVnd) })}</span>
      <label className="ad-plan__pct">
        {t("admin.plans.percent")}
        <input type="number" min={0} max={MAX_PERCENT} step={1} value={Number.isNaN(percent) ? "" : percent} onChange={(e) => { setPercent(e.target.valueAsNumber); }} data-testid={`plan-pct-${plan.code}`} />
      </label>
      <span className="ad-plan__new" aria-live="polite">{valid ? t("admin.plans.preview", { price: money(previewPrice(plan.listPriceVnd, percent)) }) : t("admin.plans.invalid")}</span>
      <button type="button" className="cp-button cp-button--primary" disabled={!valid} onClick={save} data-testid={`plan-save-${plan.code}`}>{t("admin.settings.save")}</button>
      {msg && <span role={msg.ok ? "status" : "alert"} className={msg.ok ? "ad-plan__ok" : "ad-plan__err"}>{msg.text}</span>}
    </li>
  );
}

/** Mục giá các gói. */
export function PlanDiscounts(): ReactNode {
  const [plans, setPlans] = useState<readonly BillingPlan[] | null>(null);
  const [error, setError] = useState("");
  const load = (): void => { void getBillingPlans({}).then((r) => { if (r.ok) setPlans(r.value.plans); else setError(t(toUserMessageKey(r.error))); }); };
  useEffect(load, []);
  return (
    <section className="cp-card ad-group" aria-labelledby="grp-plans" data-testid="plan-discounts">
      <h2 id="grp-plans">{t("admin.plans.title")}</h2>
      <p className="ad-hint">{t("admin.plans.note")}</p>
      {!plans ? <p role="status">{error || t("admin.loading")}</p> : <ul className="ad-plans">{plans.map((p) => <PlanRow key={p.code} plan={p} onSaved={load} />)}</ul>}
    </section>
  );
}
