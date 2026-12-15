/**
 * @file 05-source/frontend/app-classroom/src/routes/checkout/checkout-page.tsx
 * @purpose Trang Mua gói /mua-goi: thẻ quyền dùng hiện tại (học viên) + 5 thẻ gói (giá, giá niêm yết gạch, % giảm, giá mỗi tháng); bấm Chọn → khách thì đăng nhập Google rồi quay lại, học viên thì tạo đơn → khung chuyển khoản VietQR; đã thanh toán → "Đã mở đến hết ngày dd/mm/yyyy"
 * @exports CheckoutPage
 * @reuses @classplay/api-client (getBillingPlans, createBillingOrder), app/account, site/site-layout, access-badge, pay-panel, checkout-model
 * @standards UX-01 (một hành động chính mỗi bước), WCAG (giá gạch có chữ đọc được, role=status/alert), MOB (thẻ 1 cột ở 360 px), SEC-04 (server kiểm quyền), ADR-0019
 * @change openspec/changes/add-paywall
 */
import type { BillingOrder, BillingPlan } from "@classplay/schemas";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { startGoogleSignIn, useAccount } from "../../app/account";
import { navigate } from "../../app/router";
import { useSaleOpen } from "../../app/sale-open";
import { useSiteSettings } from "../../app/site-settings-context";
import { useCheckoutT as useT } from "./checkout-t";
import { refreshUnlock } from "../shared/pack-unlock";
import { SiteLayout } from "../site/site-layout";
import { SiteLink } from "../site/site-link";
import { AccessBadge, useMyAccess } from "./access-badge";
import { discountPercent, formatDay, formatVnd } from "./checkout-model";
import { PayPanel } from "./pay-panel";
import { clearPendingOrder, restorePendingOrder, savePendingOrder } from "./pending-order";
import "../home/home.css";
import "../learn/learn.css";
import "../account/account.css";
import "./gift.css";

const MONTHS_PER_YEAR = 12;
const UNAVAILABLE = 503;
const api = () => import("../../app/api-zone");
type Plans = { readonly state: "loading" } | { readonly state: "error" } |{ readonly state: "ready"; readonly plans: readonly BillingPlan[] };
type Step = { readonly kind: "pick"; readonly error: string | null; readonly busy: boolean } | { readonly kind: "pay"; readonly order: BillingOrder } | { readonly kind: "paid" };

/** Danh sách gói (công khai). */
function usePlans(): { readonly plans: Plans; readonly retry: () => void } {
  const [plans, setPlans] = useState<Plans>({ state: "loading" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const stop = new AbortController();
    void api().then((m) => m.getBillingPlans({}, { signal: stop.signal })).then((r) => { if (!stop.signal.aborted) setPlans(r.ok ? { state: "ready", plans: r.value.plans } : { state: "error" }); }, () => { if (!stop.signal.aborted) setPlans({ state: "error" }); });
    return () => { stop.abort(); };
  }, [attempt]);
  return { plans, retry: () => { setPlans({ state: "loading" }); setAttempt((n) => n + 1); } };
}

/** Giá hiện trên thẻ: giá lần đầu (nếu còn được) gạch giá thường; không thì giá thường gạch giá niêm yết. Máy chủ tự áp đúng giá khi tạo đơn. */
function priceOf(plan: BillingPlan, first: boolean): { readonly price: number; readonly list: number; readonly promo: boolean; readonly off: number } {
  const promo = first && plan.firstPriceVnd !== null;
  const price = promo && plan.firstPriceVnd !== null ? plan.firstPriceVnd : plan.priceVnd;
  const list = promo ? plan.priceVnd : plan.listPriceVnd;
  return { price, list, promo, off: discountPercent(price, list) };
}

/** "3 tháng" / "1 năm". */
function planName(months: number, t: (k: string, p?: Record<string, string | number>) => string): string {
  return months % MONTHS_PER_YEAR === 0 ? t("checkout.years", { n: months / MONTHS_PER_YEAR }) : t("checkout.months", { n: months });
}

/** Đã thanh toán: thông báo thành công, ngày hết hạn và nút vào học ngay. */
function PaidCard({ lastDay }: { readonly lastDay: string | null }): ReactNode {
  const t = useT();
  return (
    <section className="ln-panel co-paid" role="status" data-testid="pay-done">
      <h2 className="hm-title">🎉 {t("checkout.paidTitle")}</h2>
      <p>{lastDay ? t("checkout.paidUntil", { day: formatDay(lastDay) }) : t("checkout.paidSoon")}</p>
      <button type="button" className="hm-play" data-testid="pay-done-learn" onClick={() => { navigate("/hoc"); }}>{t("checkout.freeNowLearn")}</button>
    </section>
  );
}

/** Thẻ một gói. */
function PlanCard({ plan, busy, first, onPick }: { readonly plan: BillingPlan; readonly busy: boolean; readonly first: boolean; readonly onPick: (code: string) => void }): ReactNode {
  const t = useT();
  const { price, list, promo, off } = priceOf(plan, first);
  const badge = promo ? `${t("checkout.first")} · ${t("checkout.off", { n: off })}` : t("checkout.off", { n: off });
  return (
    <li className={promo ? "co-plan co-plan--first" : "co-plan"} data-testid={`plan-${plan.code}`}>
      {off > 0 && <span className="co-plan__off">{badge}</span>}
      <h3 className="co-plan__name">{planName(plan.months, t)}</h3>
      <p className="co-plan__price">{formatVnd(price)}</p>
      {off > 0 && <p className="co-plan__list"><s aria-label={t("checkout.listPrice", { price: formatVnd(list) })}>{formatVnd(list)}</s></p>}
      <p className="co-plan__per">{promo ? t("checkout.firstNote") : t("checkout.perMonth", { price: formatVnd(plan.perMonthVnd) })}</p>
      <button type="button" className="hm-play co-plan__go" disabled={busy} onClick={() => { onPick(plan.code); }}>{t("checkout.pick")}</button>
    </li>
  );
}

/** Tham số `?goi=` (gói khách đã chọn trước khi đăng nhập) — chỉ nhận mã gói dạng chữ/số ngắn. */
const PLAN_PARAM = "goi";
const pendingPlan = (): string | null => { const v = new URLSearchParams(location.search).get(PLAN_PARAM); return v && /^[a-z0-9]{1,8}$/u.test(v) ? v : null; };

/** Tạo đơn cho gói. Khách → đăng nhập Google rồi quay lại `/mua-goi?goi=…` (trang tự tiếp tục gói đó). Đơn tạo xong được lưu — tải lại trang vẫn thấy QR. */
function usePick(learner: boolean, setStep: (s: Step) => void): (code: string) => void {
  return useCallback((code: string) => {
    setStep({ kind: "pick", error: null, busy: true });
    if (!learner) {
      void startGoogleSignIn(`/mua-goi?${PLAN_PARAM}=${code}`).then((ok) => { if (!ok) setStep({ kind: "pick", busy: false, error: "gate.error" }); });
      return;
    }
    void api().then((m) => m.createBillingOrder({ body: { plan: code } })).then((r) => {
      if (r.ok) { savePendingOrder(r.value); setStep({ kind: "pay", order: r.value }); scrollTo({ top: 0 }); return; }
      setStep({ kind: "pick", busy: false, error: r.error.status === UNAVAILABLE ? "checkout.unavailable" : r.error.errorKey });
    }, () => { setStep({ kind: "pick", busy: false, error: "error.network" }); });
  }, [learner, setStep]);
}

/** Học viên mở trang: đơn còn chờ → khung QR (đã trả → báo xong + làm mới quyền mở khoá); vừa đăng nhập với `?goi=` → tự tạo đơn gói đó (một lần, xoá tham số khỏi địa chỉ). */
function useResume({ learner, plans, setStep, pick, onPaid }: {
  readonly learner: boolean; readonly plans: Plans; readonly setStep: (s: Step) => void; readonly pick: (code: string) => void; readonly onPaid: () => void;
}): void {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!learner || done || plans.state !== "ready") return;
    setDone(true);
    void restorePendingOrder().then((r) => {
      if (r.kind === "pay") { setStep({ kind: "pay", order: r.order }); return; }
      if (r.kind === "paid") { onPaid(); return; }
      const want = pendingPlan();
      if (!want) return;
      history.replaceState(history.state, "", location.pathname);
      if (plans.plans.some((p) => p.code === want)) pick(want);
    });
  }, [learner, done, plans, setStep, pick, onPaid]);
}

/** Bảng chọn gói. */
function PlanList({ plans, step, first, onPick, onRetry }: { readonly plans: Plans; readonly step: Step & { readonly kind: "pick" }; readonly first: boolean; readonly onPick: (code: string) => void; readonly onRetry: () => void }): ReactNode {
  const t = useT();
  if (plans.state === "loading") return <p className="ln-msg" role="status">{t("learn.loading")}</p>;
  if (plans.state === "error") return <div className="ln-msg" role="alert"><p>{t("checkout.plansError")}</p><button type="button" className="hm-play" onClick={onRetry}>{t("checkout.retry")}</button></div>;
  return (
    <section className="ln-panel" aria-label={t("checkout.plans")}>
      {step.error && <p className="ac-error co-error" role="alert">{t(step.error)}</p>}
      <ul className="co-plans">{plans.plans.map((p) => <PlanCard key={p.code} plan={p} busy={step.busy} first={first} onPick={onPick} />)}</ul>
      <p className="hm-note">{t("checkout.note")} · <SiteLink href="/chinh-sach-bao-mat">Chính sách bảo mật</SiteLink> · <SiteLink href="/dieu-khoan">Điều khoản</SiteLink></p>
    </section>
  );
}

/** Bảng gói tham khảo (chế độ không bán trực tuyến, giống sotaygiaothong.io.vn): chỉ xem mức tham khảo và bấm nhắn tin trực tiếp với quản trị, không tạo đơn hàng / không sinh QR. */
function ReferencePlans({ plans, email }: { readonly plans: Plans; readonly email: string }): ReactNode {
  const t = useT();
  if (plans.state !== "ready") return null;
  const ask = (p: BillingPlan): void => {
    const label = `${planName(p.months, t)} (${formatVnd(p.priceVnd)})`;
    navigate(`/hoi-dap?goi=${encodeURIComponent(label)}`);
  };
  return (
    <section className="ln-panel" aria-label={t("checkout.plans")} data-testid="checkout-inquiry-plans">
      <ul className="co-plans">
        {plans.plans.map((p) => {
          const { price, list, off } = priceOf(p, false);
          return (
            <li key={p.code} className="co-plan" data-testid={`plan-ref-${p.code}`}>
              {off > 0 && <span className="co-plan__off">{t("checkout.off", { n: off })}</span>}
              <h3 className="co-plan__name">{planName(p.months, t)}</h3>
              <p className="co-plan__price">{formatVnd(price)}</p>
              {off > 0 && <p className="co-plan__list"><s aria-label={t("checkout.listPrice", { price: formatVnd(list) })}>{formatVnd(list)}</s></p>}
              <p className="co-plan__per">{t("checkout.perMonth", { price: formatVnd(p.perMonthVnd) })}</p>
              <button type="button" className="hm-play co-plan__go" onClick={() => { ask(p); }} data-testid={`plan-ask-${p.code}`}>💬 Liên hệ tư vấn</button>
            </li>
          );
        })}
      </ul>
      <p className="hm-note">Website không tạo đơn hàng hay thanh toán trực tuyến — bấm “Liên hệ tư vấn” để nhắn trực tiếp đội ChapyVoca hoặc gửi email {email}. · <SiteLink href="/chinh-sach-bao-mat">Chính sách bảo mật</SiteLink> · <SiteLink href="/dieu-khoan">Điều khoản</SiteLink></p>
    </section>
  );
}

/** Chưa mở bán trực tuyến: Chapy rủ học miễn phí + bảng gói tham khảo chỉ liên hệ nhắn tin trực tiếp với admin (không đặt hàng, không sinh QR). */
function FreeForNow(): ReactNode {
  const t = useT();
  const site = useSiteSettings();
  const donate = site["billing.donate"] === true;
  const email = typeof site["legal.email"] === "string" && site["legal.email"].trim() ? site["legal.email"].trim() : "gaoden1411@gmail.com";
  const { plans } = usePlans();
  return (
    <SiteLayout testId="checkout-ready">
      <section className="gf-hero" aria-labelledby="co-free-h" data-testid="checkout-free">
        <img className="gf-cry" src="/mascot/chapy/pose-play.svg" alt="" width={170} height={163} />
        <div className="gf-bubbles">
          <h1 id="co-free-h" className="gf-say gf-say--big">{t("checkout.freeNowTitle")}</h1>
          <p className="gf-say">{t("checkout.freeNow1")}</p>
          {donate && <p className="gf-say">{t("checkout.freeNow2")}</p>}
        </div>
      </section>
      <div className="co-free-tools">
        <button type="button" className="hm-play" onClick={() => { navigate("/hoc"); }}>{t("checkout.freeNowLearn")}</button>
        <button type="button" className="cp-button" onClick={() => { navigate("/hoi-dap"); }} data-testid="checkout-support">💬 Liên hệ hỗ trợ</button>
        {donate && <button type="button" className="cp-button" onClick={() => { navigate("/tang-co"); }} data-testid="checkout-gift">🌿 {t("checkout.freeNowGo")}</button>}
      </div>
      <ReferencePlans plans={plans} email={email} />
    </SiteLayout>
  );
}

/** Trang Mua gói: chưa mở bán → lời mời của Chapy; đang bán → chọn gói + thanh toán. */
export function CheckoutPage(): ReactNode {
  return useSaleOpen() ? <SaleCheckout /> : <FreeForNow />;
}

/** Mua gói (đang mở bán). */
function SaleCheckout(): ReactNode {
  const t = useT();
  const account = useAccount();
  const learner = account.kind === "learner";
  const [step, setStep] = useState<Step>({ kind: "pick", error: null, busy: false });
  const [version, setVersion] = useState(0);
  const access = useMyAccess(learner, version);
  const { plans, retry } = usePlans();
  const pick = usePick(learner, setStep);
  const onPaid = useCallback(() => { clearPendingOrder(); setStep({ kind: "paid" }); setVersion((v) => v + 1); void refreshUnlock(); }, []); // mở khoá HSK 3+ ngay (tải lại gói đầy đủ)
  useResume({ learner, plans, setStep, pick, onPaid });
  const first = access?.firstPurchase ?? true; // khách: hiện giá lần đầu (máy chủ vẫn kiểm khi tạo đơn)
  const back = useCallback(() => { clearPendingOrder(); setStep({ kind: "pick", error: null, busy: false }); }, []);
  const body = step.kind === "pick" ? <PlanList plans={plans} step={account.kind === "loading" ? { ...step, busy: true } : step} first={first} onPick={pick} onRetry={retry} />
    : step.kind === "pay" ? <PayPanel order={step.order} onPaid={onPaid} onBack={back} />
    : <PaidCard lastDay={access?.lastDay ?? null} />;
  return (
    <SiteLayout testId="checkout-ready">
      <div className="hm-hello"><h1 className="hm-h1">{t("checkout.title")}</h1><p className="hm-lead">{t(learner ? "checkout.lead" : "checkout.leadGuest")}</p></div>
      {step.kind !== "paid" && <AccessBadge access={access} buy={false} />}
      {body}
    </SiteLayout>
  );
}
