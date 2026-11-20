/**
 * @file 05-source/frontend/app-admin/src/feedback/feedback-page.tsx
 * @purpose Trang quản trị "Đánh giá & quà" (add-launch-access): điểm sao trung bình + số lượt + thanh theo từng mức sao, danh sách đánh giá mới nhất (sao, lời nhắn, nơi đánh giá, học viên/khách, lúc gửi), và các lượt tặng Chapy bó cỏ đã nhận + tổng tiền
 * @exports FeedbackPage
 * @reuses api-client (getAdminFeedback, toUserMessageKey), i18n/t
 * @standards UX (đọc nhanh), WCAG (bảng có tiêu đề, sao kèm chữ)
 * @change openspec/changes/add-launch-access
 */
import { getAdminFeedback, toUserMessageKey } from "@classplay/api-client";
import { useEffect, useState, type ReactNode } from "react";
import { t } from "../i18n/t";

type Data = Extract<Awaited<ReturnType<typeof getAdminFeedback>>, { ok: true }>["value"];
const STARS = [5, 4, 3, 2, 1] as const;
const vnd = (n: number): string => `${n.toLocaleString("vi-VN")} ₫`;
const when = (iso: string): string => new Date(iso).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
const stars = (n: number): string => "★".repeat(n) + "☆".repeat(STARS.length - n);

/** Tổng quan sao. */
function Summary({ d }: { readonly d: Data }): ReactNode {
  const max = Math.max(1, ...d.stats.byStars);
  return (
    <div className="ad-card ad-fb-summary">
      <div className="ad-fb-avg"><strong>{d.stats.average.toFixed(1)}</strong><span className="ad-fb-stars" aria-hidden="true">{stars(Math.round(d.stats.average))}</span><span>{t("admin.fb.count", { n: d.stats.count })}</span></div>
      <ul className="ad-fb-bars">{STARS.map((s) => {
        const n = d.stats.byStars.at(s - 1) ?? 0;
        return <li key={s}><span>{s}★</span><span className="ad-fb-bar"><span style={{ inlineSize: `${String((n / max) * 100)}%` }} /></span><span>{n}</span></li>;
      })}</ul>
      <div className="ad-tile ad-card"><strong>{vnd(d.giftTotalVnd)}</strong><span>🌿 {t("admin.fb.giftTotal", { n: d.gifts.length })}</span></div>
    </div>
  );
}

/** Danh sách đánh giá. */
function Ratings({ d }: { readonly d: Data }): ReactNode {
  if (d.ratings.length === 0) return <p className="ad-muted">{t("admin.fb.noRatings")}</p>;
  return (
    <ul className="ad-fb-list" data-testid="fb-ratings">{d.ratings.map((r, i) => (
      <li key={`${r.createdAt}-${String(i)}`} className="ad-card ad-fb-item">
        <span className="ad-fb-stars" aria-label={t("admin.fb.starsLabel", { n: r.stars })}>{stars(r.stars)}</span>
        {r.comment ? <p className="ad-fb-text">{r.comment}</p> : <p className="ad-muted">{t("admin.fb.noComment")}</p>}
        <span className="ad-meta">{r.learner ?? t("admin.fb.guest")} · {t(`admin.fb.ctx.${r.context.split(":")[0] ?? ""}`)}{r.context.includes(":") ? ` (${r.context.split(":")[1] ?? ""})` : ""} · {when(r.createdAt)}</span>
      </li>
    ))}</ul>
  );
}

/** Các lượt tặng cỏ. */
function Gifts({ d }: { readonly d: Data }): ReactNode {
  if (d.gifts.length === 0) return <p className="ad-muted">{t("admin.fb.noGifts")}</p>;
  return (
    <div className="ad-scroll"><table className="ad-table" data-testid="fb-gifts">
      <thead><tr><th>{t("admin.fb.col.when")}</th><th>{t("admin.fb.col.who")}</th><th>{t("admin.fb.col.amount")}</th><th>{t("admin.fb.col.code")}</th></tr></thead>
      <tbody>{d.gifts.map((g) => <tr key={g.code}><td>{when(g.paidAt)}</td><td>{g.learner ?? t("admin.fb.guest")}</td><td>{vnd(g.amountVnd)}</td><td><code>{g.code}</code></td></tr>)}</tbody>
    </table></div>
  );
}

/** Trang Đánh giá & quà. */
export function FeedbackPage(): ReactNode {
  const [d, setD] = useState<Data | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { void getAdminFeedback().then((r) => { if (r.ok) setD(r.value); else setError(t(toUserMessageKey(r.error))); }); }, []);
  return (
    <section className="ad-stack" aria-labelledby="ad-fb-h">
      <h1 id="ad-fb-h">{t("admin.tab.feedback")}</h1>
      <p className="ad-muted">{t("admin.fb.hint")}</p>
      {error && <p className="ad-error" role="alert">{error}</p>}
      {!d && !error && <p className="ad-muted" role="status">{t("admin.loading")}</p>}
      {d && <><Summary d={d} /><h2>{t("admin.fb.ratings")}</h2><Ratings d={d} /><h2>🌿 {t("admin.fb.gifts")}</h2><Gifts d={d} /></>}
    </section>
  );
}
