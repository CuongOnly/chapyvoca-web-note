/**
 * @file 05-source/frontend/app-classroom/src/app/rating-ask.tsx
 * @purpose Hỏi đánh giá 5 sao (add-launch-access): nơi nào học xong một phần thì gọi askRating("section:…"); chỗ đặt RatingSlot ở gốc app nghe sự kiện rồi mới nạp lười hộp đánh giá (chunk zone-delight — phần chung chỉ có bộ nghe này). Quản trị tắt "learning.ratingPrompt" → không tự hỏi (nút "Đánh giá" bấm tay vẫn mở)
 * @exports askRating, RatingSlot, RATE_EVENT
 * @reuses features/delight/rating-dialog (nạp lười), app/site-settings-context
 * @standards PERFORMANCE §3 (không cộng vào phần chung), UX
 * @change openspec/changes/add-launch-access
 */
import { lazy, Suspense, useEffect, useState, type ReactNode } from "react";
import { useSiteSettings } from "./site-settings-context";

/** Tên sự kiện. */
export const RATE_EVENT = "chapy:rate";
interface Ask { readonly context: string; readonly manual: boolean }

const RatingDialog = lazy(() => import("../features/delight/rating-dialog").then((m) => ({ default: m.RatingDialog })));

/** Xin đánh giá. `manual` = người dùng tự bấm nút (luôn mở, bỏ qua hẹn "để sau"). */
export function askRating(context: string, manual = false): void {
  const safe = context.toLowerCase().replace(/[^a-z0-9:._-]+/gu, "-").slice(0, 60); // khớp RATING_CONTEXT của máy chủ
  dispatchEvent(new CustomEvent<Ask>(RATE_EVENT, { detail: { context: safe, manual } }));
}

/** Chỗ đặt hộp đánh giá (một lần ở gốc app). */
export function RatingSlot(): ReactNode {
  const enabled = useSiteSettings()["learning.ratingPrompt"] !== false;
  const [ask, setAsk] = useState<Ask | null>(null);
  useEffect(() => {
    const on = (e: Event): void => {
      const d: unknown = e instanceof CustomEvent ? e.detail : null;
      if (typeof d === "object" && d !== null && "context" in d && typeof d.context === "string") setAsk({ context: d.context, manual: "manual" in d && d.manual === true });
    };
    addEventListener(RATE_EVENT, on);
    return () => { removeEventListener(RATE_EVENT, on); };
  }, []);
  if (!ask || (!ask.manual && !enabled)) return null;
  return <Suspense fallback={null}><RatingDialog key={ask.context} context={ask.context} manual={ask.manual} onClose={() => { setAsk(null); }} /></Suspense>;
}
