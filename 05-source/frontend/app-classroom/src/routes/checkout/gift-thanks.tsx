/**
 * @file 05-source/frontend/app-classroom/src/routes/checkout/gift-thanks.tsx
 * @purpose Lời cảm ơn khi bó cỏ tới: Chapy vừa khóc vừa chắp tay cúi chào (pose-bow.svg), tim + lá bay, số tiền đã nhận, nút chấm sao — dùng ở trang /tang-co và thẻ chân trang (compact)
 * @exports GiftThanks, BOW, CRY
 * @reuses app/rating-ask, checkout/{checkout-model (formatVnd), checkout-t}
 * @standards ADR-0019, WCAG (role=status khi tiền về, ảnh có alt), UX (chữ tối trên nền sáng), rule 7
 * @change openspec/changes/add-launch-access
 */
import type { ReactNode } from "react";
import { askRating } from "../../app/rating-ask";
import { formatVnd } from "./checkout-model";
import { useCheckoutT as useT } from "./checkout-t";
import "./gift.css";

const HEARTS = 10;
/** Ảnh Chapy cúi chào / rưng rưng. */
export const BOW = "/mascot/chapy/pose-bow.svg";
export const CRY = "/mascot/chapy/pose-cry.svg";

/** Chapy vừa khóc vừa cúi chào cảm ơn + mưa tim/lá. `compact` = thẻ ở chân trang. */
export function GiftThanks({ amount, compact = false }: { readonly amount: number; readonly compact?: boolean }): ReactNode {
  const t = useT();
  return (
    <section className={`gf-thanks${compact ? " gf-thanks--compact" : " ln-panel"}`} role="status" data-testid="gift-thanks">
      <div className="gf-hearts" aria-hidden="true">{Array.from({ length: HEARTS }, (_, i) => <span key={i} className="gf-heart">{i % 3 === 0 ? "🌿" : "💛"}</span>)}</div>
      <img className="gf-bow" src={BOW} alt={t("gift.bowAlt")} width={compact ? 150 : 240} height={compact ? 140 : 225} />
      <p className="gf-say gf-say--big">{t("gift.thanks1")}</p>
      <p className="gf-say">{amount > 0 ? t("gift.thanks2", { amount: formatVnd(amount) }) : t("gift.thanks2plain")}</p>
      {!compact && <p className="gf-say">{t("gift.thanks3")}</p>}
      <button type="button" className="hm-play" onClick={() => { askRating("gift", true); }} data-testid="gift-rate-after">⭐ {t("gift.rate")}</button>
    </section>
  );
}
