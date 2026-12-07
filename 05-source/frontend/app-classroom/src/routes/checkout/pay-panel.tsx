/**
 * @file 05-source/frontend/app-classroom/src/routes/checkout/pay-panel.tsx
 * @purpose Khung chuyển khoản của một đơn: ảnh VietQR + thông tin ngân hàng (sao chép từng dòng), nội dung chuyển khoản là mã đơn, đếm ngược hạn chờ 24 giờ, tự hỏi trạng thái đơn mỗi 5 s (dừng khi tab ẩn, khi đã trả, khi hết hạn, khi rời trang) → báo "đã thanh toán"
 * @exports PayPanel, CopyRow, SaveQr
 * @reuses @classplay/api-client (getBillingOrder), checkout-t, checkout-model
 * @standards UX-01 (một hành động chính: quét QR), WCAG (aria-live, nút có nhãn), MOB (chạm ≥ 48 px), rule 4 (dọn hẹn giờ), ADR-0019 §2
 * @change openspec/changes/add-paywall
 */
import type { BillingOrder } from "@classplay/schemas";
import { useEffect, useState, type ReactNode } from "react";
import { useCheckoutT as useT } from "./checkout-t";
import { formatCountdown, formatVnd, msLeft, POLL_MS } from "./checkout-model";
import "./checkout.css"; // các class co-* dùng ở đây — nạp tại chỗ để trang tặng cỏ (không qua trang Mua gói) cũng có style

const TICK_MS = 1000;
const COPIED_MS = 1800;
const QR_SIZE = 240;
const api = () => import("../../app/api-zone");

/** Hỏi trạng thái đơn tới khi "paid" (tab ẩn → không hỏi). */
function usePaid(code: string, expired: boolean): boolean {
  const [paid, setPaid] = useState(false);
  useEffect(() => {
    if (paid || expired) return undefined;
    const stop = new AbortController();
    const check = (): void => {
      if (document.hidden) return;
      void api().then((m) => m.getBillingOrder({ params: { code } }, { signal: stop.signal })).then((r) => { if (!stop.signal.aborted && r.ok && r.value.status === "paid") setPaid(true); }, () => undefined);
    };
    const id = setInterval(check, POLL_MS);
    document.addEventListener("visibilitychange", check);
    return () => { stop.abort(); clearInterval(id); document.removeEventListener("visibilitychange", check); };
  }, [code, paid, expired]);
  return paid;
}

/** Số ms còn lại, cập nhật mỗi giây. */
function useCountdown(payBy: string): number {
  const [left, setLeft] = useState(() => msLeft(payBy, Date.now()));
  useEffect(() => {
    const id = setInterval(() => { setLeft(msLeft(payBy, Date.now())); }, TICK_MS);
    return () => { clearInterval(id); };
  }, [payBy]);
  return left;
}

/** Một dòng thông tin + nút sao chép. */
export function CopyRow({ label, value, shown, id }: { readonly label: string; readonly value: string; readonly shown?: string; readonly id: string }): ReactNode {
  const t = useT();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return undefined;
    const tm = setTimeout(() => { setDone(false); }, COPIED_MS);
    return () => { clearTimeout(tm); };
  }, [done]);
  const copy = (): void => { void navigator.clipboard.writeText(value).then(() => { setDone(true); }, () => undefined); };
  return (
    <div className="co-row">
      <dt>{label}</dt>
      <dd><span className="co-row__val" data-testid={`pay-${id}`}>{shown ?? value}</span>
        <button type="button" className={`co-copy${done ? " is-done" : ""}`} onClick={copy} aria-label={t("checkout.copyLabel", { what: label })} title={t("checkout.copy")}>
          <span className="co-copy__chip" aria-hidden="true">
            {done ? <span className="co-copy__tick">✓</span> : <svg className="co-copy__icon" viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" /></svg>}
          </span>
          <span className="co-copy__tip" role="status">{done ? t("checkout.copied") : ""}</span>
        </button></dd>
    </div>
  );
}

/** Trả bằng chính điện thoại đang mở web (không tự quét được màn hình mình): lưu ảnh QR rồi chọn ảnh trong app ngân hàng — CSS chỉ hiện trên màn cảm ứng. */
export function SaveQr({ url, testId }: { readonly url: string; readonly testId: string }): ReactNode {
  const t = useT();
  return (
    <>
      <a className="ln-chip co-qr__save" href={url} target="_blank" rel="noopener noreferrer" data-testid={testId}>⬇ {t("checkout.saveQr")}</a>
      <p className="co-qr__phone">{t("checkout.samePhone")}</p>
    </>
  );
}

/** Khung chuyển khoản; `onPaid` khi máy chủ báo đã nhận tiền, `onBack` chọn gói khác. */
export function PayPanel({ order, onPaid, onBack }: { readonly order: BillingOrder; readonly onPaid: () => void; readonly onBack: () => void }): ReactNode {
  const t = useT();
  const left = useCountdown(order.payBy);
  const paid = usePaid(order.code, left === 0);
  useEffect(() => { if (paid) onPaid(); }, [paid, onPaid]);
  if (left === 0) {
    return <section className="ln-panel co-pay" data-testid="pay-expired"><p className="ln-msg" role="alert">{t("checkout.expired")}</p><button type="button" className="hm-play" onClick={onBack}>{t("checkout.again")}</button></section>;
  }
  const note = `SEVQR ${order.code}`;
  return (
    <section className="ln-panel co-pay" data-testid="pay-panel" aria-labelledby="co-pay-title">
      <h2 id="co-pay-title" className="hm-title">{t("checkout.payTitle")}</h2>
      <div className="co-pay__grid">
        <figure className="co-qr"><img src={order.qrUrl} width={QR_SIZE} height={QR_SIZE} alt={t("checkout.qrAlt", { amount: formatVnd(order.amountVnd) })} referrerPolicy="no-referrer" /><figcaption>{t("checkout.qrHint")}</figcaption>
          <SaveQr url={order.qrUrl} testId="pay-save-qr" /></figure>
        <dl className="co-info">
          <CopyRow id="amount" label={t("checkout.amount")} value={String(order.amountVnd)} shown={formatVnd(order.amountVnd)} />
          <CopyRow id="code" label={t("checkout.content")} value={note} />
          <CopyRow id="account" label={t("checkout.account")} value={order.bank.account} />
          <div className="co-row"><dt>{t("checkout.bank")}</dt><dd><span className="co-row__val">{order.bank.bankCode}</span></dd></div>
          <div className="co-row"><dt>{t("checkout.accountName")}</dt><dd><span className="co-row__val">{order.bank.accountName}</span></dd></div>
        </dl>
      </div>
      <p className="co-warn">⚠️ {t("checkout.contentWarn", { code: note })}</p>
      <p className="co-wait" role="status" data-testid="pay-waiting"><span className="co-dot" aria-hidden="true" />{t("checkout.waiting")}</p>
      <p className="co-timer">{t("checkout.payBy", { time: formatCountdown(left) })}</p>
      <button type="button" className="ln-chip" onClick={onBack}>{t("checkout.otherPlan")}</button>
    </section>
  );
}
