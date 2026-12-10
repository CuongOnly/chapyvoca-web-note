/**
 * @file 05-source/frontend/app-classroom/src/routes/checkout/gift-page.tsx
 * @purpose Trang "Tặng Chapy bó cỏ tươi" /tang-co (add-launch-access): Chapy rưng rưng + lời thoại, QR SePay KHÔNG kèm số tiền (người tặng tự nhập) + thông tin chuyển khoản, nút chấm sao; tiền về → lời cảm ơn (gift-thanks)
 * @exports GiftPage
 * @reuses checkout/gift-model (useGift, useReceived), app/rating-ask, checkout/{pay-panel (CopyRow), checkout-model (formatVnd), checkout-t}, site/{site-layout,site-link}
 * @standards ADR-0019, WCAG (role=status khi tiền về, ảnh có alt), UX (một thao tác, chữ tối trên nền sáng), rule 7
 * @change openspec/changes/add-launch-access
 */
import type { Gift } from "@classplay/schemas";
import type { ReactNode } from "react";
import { askRating } from "../../app/rating-ask";
import { useSiteSettings } from "../../app/site-settings-context";
import { SiteLayout } from "../site/site-layout";
import { useCheckoutT as useT } from "./checkout-t";
import { useGift, useReceived } from "./gift-model";
import { BOW, CRY, GiftThanks } from "./gift-thanks";
import { CopyRow, SaveQr } from "./pay-panel";
import "../learn/learn.css";
import "./gift.css";

const QR_SIZE = 240;

/** Khung quét mã đầy đủ (trang /tang-co). */
function GiftQr({ gift }: { readonly gift: Gift }): ReactNode {
  const t = useT();
  const note = `SEVQR ${gift.code}`;
  return (
    <section className="ln-panel gf-pay" aria-labelledby="gf-pay-h" data-testid="gift-pay">
      <p id="gf-pay-h" className="gf-say gf-say--big">{t("gift.payTitle")}</p>
      <div className="gf-pay__grid">
        <figure className="co-qr gf-qr"><img src={gift.qrUrl} width={QR_SIZE} height={QR_SIZE} alt={t("gift.qrAlt")} referrerPolicy="no-referrer" /><figcaption>{t("gift.qrHint")}</figcaption><SaveQr url={gift.qrUrl} testId="gift-save-qr" /></figure>
        <div className="gf-side">
          <dl className="co-info">
            <CopyRow id="code" label={t("checkout.content")} value={note} />
            <CopyRow id="account" label={t("checkout.account")} value={gift.bank.account} />
            <div className="co-row"><dt>{t("checkout.bank")}</dt><dd><span className="co-row__val">{gift.bank.bankCode}</span></dd></div>
            <div className="co-row"><dt>{t("checkout.accountName")}</dt><dd><span className="co-row__val">{gift.bank.accountName}</span></dd></div>
          </dl>
          <button type="button" className="cp-button gf-rate" onClick={() => { askRating("gift", true); }} data-testid="gift-rate">⭐ {t("gift.rate")}</button>
        </div>
      </div>
      <p className="co-warn">💬 {t("gift.contentWarn", { code: note })}</p>
      <p className="co-wait" role="status"><span className="co-dot" aria-hidden="true" />{t("gift.waiting")}</p>
    </section>
  );
}

/** Trang tặng Chapy bó cỏ (ẩn QR hoàn toàn khi tắt billing.donate). */
function ActiveGiftPage(): ReactNode {
  const t = useT();
  const [load, retry] = useGift();
  const received = useReceived(load.kind === "ready" ? load.gift.code : null);
  return (
    <SiteLayout testId="gift-ready">
      <section className="gf-hero" aria-labelledby="gf-h">
        <img className="gf-cry" src={received === null ? CRY : BOW} alt="" width={170} height={163} />
        <div className="gf-bubbles">
          <h1 id="gf-h" className="gf-say gf-say--big">{t("gift.hello")}</h1>
          <p className="gf-say">{t("gift.story")}</p>
          <p className="gf-say">{t("gift.anyAmount")}</p>
        </div>
      </section>
      {received !== null ? <GiftThanks amount={received} />
        : load.kind === "ready" ? <GiftQr gift={load.gift} />
        : load.kind === "off" ? <section className="ln-panel gf-pay" role="status" data-testid="gift-off"><p className="gf-say">{t("gift.off")}</p></section>
        : load.kind === "error" ? <section className="ln-panel gf-pay" role="alert"><p className="gf-say">{t("gift.error")}</p><button type="button" className="hm-play" onClick={retry}>{t("gift.retry")}</button></section>
        : <p className="ln-msg ln-msg--hold" role="status">{t("gift.loading")}</p>}
    </SiteLayout>
  );
}

/** Trang tặng Chapy bó cỏ: tắt billing.donate → không tạo mã QR, báo miễn phí. */
export function GiftPage(): ReactNode {
  const t = useT();
  if (useSiteSettings()["billing.donate"] !== true) {
    return <SiteLayout testId="gift-ready"><section className="ln-panel gf-pay" role="status" data-testid="gift-off"><p className="gf-say">{t("gift.off")}</p></section></SiteLayout>;
  }
  return <ActiveGiftPage />;
}

