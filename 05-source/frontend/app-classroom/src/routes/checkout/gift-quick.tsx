/**
 * @file 05-source/frontend/app-classroom/src/routes/checkout/gift-quick.tsx
 * @purpose Thẻ "Tặng Chapy bó cỏ" ở chân trang (dưới cột Liên kết, nạp lười khi sắp cuộn tới): Chapy rưng rưng + bong bóng thoại + QR SePay KHÔNG kèm số tiền hiện ngay (dùng lại mã còn chờ) + nội dung CG…; tiền về → cúi chào ngay tại chỗ. KHÔNG nhập site-layout (tránh vòng: chân trang → thẻ → bố cục → chân trang)
 * @exports GiftQuick
 * @reuses checkout/{gift-model, gift-thanks, checkout-t}, site/site-link
 * @standards ADR-0019, WCAG (role=status khi tiền về, ảnh có alt), UX (chữ tối trên nền sáng), rule 7
 * @change openspec/changes/add-launch-access
 */
import type { ReactNode } from "react";
import { SiteLink } from "../site/site-link";
import { useCheckoutT as useT } from "./checkout-t";
import { useGift, useReceived, type GiftLoad } from "./gift-model";
import { CRY, GiftThanks } from "./gift-thanks";
import "./gift.css";

const QR_FOOT = 220; // QR to, rõ trong thẻ chân trang

/** Ô QR: đang tải → khung giữ chỗ; lỗi → nút thử lại; sẵn sàng → QR + mã CG…. */
function QrBox({ load, retry }: { readonly load: Exclude<GiftLoad, { readonly kind: "off" }>; readonly retry: () => void }): ReactNode {
  const t = useT();
  if (load.kind === "loading") return <div className="gf-quick__qr gf-quick__qr--wait" aria-hidden="true" />;
  if (load.kind === "error") {
    return <div className="gf-quick__qr gf-quick__err" role="alert" data-testid="footer-gift-error"><p>{t("gift.error")}</p><button type="button" className="gf-quick__retry" onClick={retry}>{t("gift.retry")}</button></div>;
  }
  return (
    <figure className="gf-quick__qr" data-testid="footer-gift-qr">
      <img src={load.gift.qrUrl} width={QR_FOOT} height={QR_FOOT} alt={t("gift.qrAlt")} referrerPolicy="no-referrer" />
      <figcaption><b className="gf-quick__code">{`SEVQR ${load.gift.code}`}</b></figcaption>
    </figure>
  );
}

/** Thẻ QR gọn ở chân trang (dưới "Liên kết"): Chapy rưng rưng + QR quét liền + nội dung; tiền về → cúi chào ngay tại chỗ. */
export function GiftQuick(): ReactNode {
  const t = useT();
  const [load, retry] = useGift();
  const received = useReceived(load.kind === "ready" ? load.gift.code : null);
  if (received !== null) return <div className="gf-quick"><GiftThanks amount={received} compact /></div>;
  if (load.kind === "off") { // chưa mở nhận cỏ: một lời nhắn, không khung QR trống, không nút dẫn vào trang cũng chưa mở
    return (
      <div className="gf-quick" data-testid="footer-gift-off" role="status">
        <div className="gf-quick__top"><img className="gf-cry gf-quick__chapy" src={CRY} alt="" width={72} height={69} /><p className="gf-quick__say">{t("gift.off")}</p></div>
      </div>
    );
  }
  return (
    <div className="gf-quick" data-testid="footer-gift">
      <div className="gf-quick__top">
        <img className="gf-cry gf-quick__chapy" src={CRY} alt="" width={72} height={69} />
        <p className="gf-quick__say">{t("gift.quickSay")}</p>
      </div>
      <QrBox load={load} retry={retry} />
      <SiteLink href="/tang-co" className="gf-quick__more" testId="footer-gift-more">🌿 {t("gift.footer.cta")} ›</SiteLink>
    </div>
  );
}

