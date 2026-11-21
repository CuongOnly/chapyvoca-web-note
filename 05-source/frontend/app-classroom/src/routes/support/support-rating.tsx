/**
 * @file 05-source/frontend/app-classroom/src/routes/support/support-rating.tsx
 * @purpose Đánh giá một câu trả lời (Chapy hoặc người hỗ trợ): 👍 Hữu ích / 👎 Chưa đúng, chạm lại để bỏ; cập nhật lạc quan, lỗi mạng thì trả về như cũ; "Chưa đúng" báo đã gửi người hỗ trợ xem lại; tin chưa có mã thật (id ≤ 0) không hiện
 * @exports RateBar
 * @reuses @classplay/api-client (rateSupportMessage), shell-context
 * @standards UX (một chạm, không bắt buộc), rule 6 (lời lẽ tích cực), rule 8 (chữ + biểu tượng, không chỉ màu), MOB (nút ≥ 48 px), WCAG (aria-pressed, role=status)
 * @change openspec/changes/add-support-rating
 */
import { rateSupportMessage } from "@classplay/api-client";
import type { SupportMessage } from "@classplay/schemas";
import { useState, type ReactNode } from "react";
import { useSupportT as useT } from "./support-t";

type Rating = 1 | -1 | null;

/** Thanh đánh giá dưới một câu trả lời. */
export function RateBar({ m }: { readonly m: SupportMessage }): ReactNode {
  const t = useT();
  const [rating, setRating] = useState<Rating>(m.rating ?? null);
  const [busy, setBusy] = useState(false);
  if (m.role === "user" || m.id <= 0) return null;
  const rate = async (next: 1 | -1): Promise<void> => {
    const value: Rating = rating === next ? null : next;
    const before = rating;
    setRating(value);
    setBusy(true);
    const r = await rateSupportMessage({ params: { id: String(m.id) }, body: { rating: value ?? 0 } }).catch(() => null);
    setBusy(false);
    if (!r?.ok) setRating(before);
  };
  return (
    <div className="sp-rate" role="group" aria-label={t("support.rate.label")}>
      <button type="button" className="sp-rate__btn" aria-pressed={rating === 1} disabled={busy} onClick={() => { void rate(1); }} data-testid={`support-rate-up-${String(m.id)}`}>👍 {t("support.rate.up")}</button>
      <button type="button" className="sp-rate__btn" aria-pressed={rating === -1} disabled={busy} onClick={() => { void rate(-1); }} data-testid={`support-rate-down-${String(m.id)}`}>👎 {t("support.rate.down")}</button>
      {rating !== null && <span className="sp-rate__note" role="status">{t(rating === 1 ? "support.rate.thanks" : "support.rate.review")}</span>}
    </div>
  );
}
