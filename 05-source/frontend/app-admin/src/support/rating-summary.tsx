/**
 * @file 05-source/frontend/app-admin/src/support/rating-summary.tsx
 * @purpose Dải số liệu đánh giá trên hộp thư hỗ trợ: tỉ lệ "hữu ích" 7 ngày (và toàn bộ), số đánh giá, số câu Chapy trả lời 7 ngày, số cuộc cần xem lại (bấm để lọc); tự làm mới khi `version` đổi
 * @exports RatingSummary, helpfulPercent
 * @reuses @classplay/api-client (getSupportRatings), i18n/t
 * @standards rule 8 (số + chữ, không chỉ màu), MOB (ô tự xuống dòng), ADR-0018
 * @change openspec/changes/add-support-rating
 */
import { getSupportRatings } from "@classplay/api-client";
import { useEffect, useState, type ReactNode } from "react";
import { t } from "../i18n/t";

const PERCENT = 100;
interface Stats { readonly rated7d: number; readonly helpful7d: number; readonly ratedAll: number; readonly helpfulAll: number; readonly answers7d: number; readonly needsReview: number }

/** Phần trăm "hữu ích" (làm tròn) hoặc "—" khi chưa có đánh giá. */
export function helpfulPercent(helpful: number, rated: number): string {
  return rated > 0 ? `${String(Math.round((helpful / rated) * PERCENT))}%` : "—";
}

/** Dải số liệu; `onReview` mở bộ lọc "cần xem lại". */
export function RatingSummary({ version, onReview }: { readonly version: number; readonly onReview: () => void }): ReactNode {
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => { void getSupportRatings().then((r) => { if (r.ok) setS(r.value); }, () => undefined); }, [version]);
  if (!s) return null;
  return (
    <ul className="ad-tiles" aria-label={t("admin.rating.title")} data-testid="rating-summary">
      <li className="cp-card ad-tile"><strong>{helpfulPercent(s.helpful7d, s.rated7d)}</strong><span>{t("admin.rating.helpful7d", { n: s.rated7d })}</span></li>
      <li className="cp-card ad-tile"><strong>{helpfulPercent(s.helpfulAll, s.ratedAll)}</strong><span>{t("admin.rating.helpfulAll", { n: s.ratedAll })}</span></li>
      <li className="cp-card ad-tile"><strong>{s.answers7d}</strong><span>{t("admin.rating.answers7d")}</span></li>
      <li className="cp-card ad-tile ad-tile--warn">
        <button type="button" className="ad-tile__btn" onClick={onReview}><strong>{s.needsReview}</strong><span>{t("admin.rating.needsReview")}</span></button>
      </li>
    </ul>
  );
}
