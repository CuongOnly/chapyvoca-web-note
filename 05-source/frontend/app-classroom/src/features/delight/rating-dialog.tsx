/**
 * @file 05-source/frontend/app-classroom/src/features/delight/rating-dialog.tsx
 * @purpose Hộp đánh giá 5 sao kiểu Chapy trò chuyện (add-launch-access): Chapy hỏi → 5 ngôi sao (chữ cảm xúc theo số sao) → chọn sao thì hiện ô kể thêm → "Gửi cho Chapy" → Chapy cúi chào cảm ơn rồi tự đóng. Bấm ✕ / Esc / nền → KHÔNG đóng ngay mà hiện lời nhắn nhỏ "Đánh giá tiếp" / "Để sau nha" (để sau → học tiếp, 1 ngày không tự hỏi; đã gửi → 30 ngày không tự hỏi; nút bấm tay luôn mở)
 * @exports RatingDialog, shouldAsk, poseFor, RATED_KEY, LATER_KEY
 * @reuses app/api-lazy (submitRating), delight/prefs, shared/zone-t, i18n/rating-*.json
 * @standards WCAG (dialog có tiêu đề, radiogroup sao, focus vào sao đầu, aria-live), UX (không chặn học: một bấm để đi), rule 7
 * @change openspec/changes/add-launch-access
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAccount } from "../../app/account";
import { useZoneT } from "../../routes/shared/zone-t";
import en from "./i18n/rating-en.json";
import vi from "./i18n/rating-vi.json";
import { delightPrefs } from "./prefs";
import "./rating.css";

const CATALOG = { vi, en };
/** Khoá lưu: lúc đã gửi / lúc bấm "để sau" (ms). */
export const RATED_KEY = "ratedAt";
export const LATER_KEY = "rateLaterAt";
const THANKS_MS = 2600;
const STARS = [1, 2, 3, 4, 5] as const;
const api = () => import("../../app/api-zone");

type Step = "ask" | "leaving" | "sending" | "thanks" | "error";

/** Chuẩn hoá tên tài khoản để lưu danh sách tài khoản đã đánh giá trong `RATED_KEY`. */
export function ratedKeyFor(accountName: string | null): string {
  const safe = accountName ? accountName.trim().toLowerCase().replace(/[^a-z0-9_-]+/gu, "_").slice(0, 40) : "";
  return safe || "guest";
}

/** Tài khoản này đã từng đánh giá chưa (hỗ trợ cả giá trị số cũ lẫn danh sách tài khoản). */
export function hasRated(stored: unknown, accountKey: string): boolean {
  if (typeof stored !== "string" || stored === "") return false;
  if (/^\d+$/u.test(stored)) return true;
  return stored.split(",").includes(accountKey);
}

/** Ghi thêm tài khoản vào danh sách đã đánh giá (thuần). */
export function markRated(stored: unknown, accountKey: string): string {
  if (typeof stored !== "string" || stored === "" || /^\d+$/u.test(stored)) return accountKey;
  const set = new Set(stored.split(",").filter(Boolean));
  set.add(accountKey);
  return [...set].join(",");
}

/** Có nên tự hỏi không (thuần): chỉ hỏi 1 lần duy nhất cho mỗi tài khoản chưa từng đánh giá. */
export function shouldAsk(ratedAt: number | null): boolean {
  return ratedAt === null;
}

/** Hàng 5 ngôi sao. */
function Stars({ value, onPick, label }: { readonly value: number; readonly onPick: (n: number) => void; readonly label: string }): ReactNode {
  return (
    <div className="rt-stars" role="radiogroup" aria-label={label}>
      {STARS.map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${String(n)}★`} className={`rt-star${n <= value ? " is-on" : ""}`} onClick={() => { onPick(n); }} data-testid={`rate-star-${String(n)}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z" /></svg>
        </button>
      ))}
    </div>
  );
}

/** Nội dung khi hỏi. */
function AskBody({ t, stars, setStars, comment, setComment, onSend, context, required }: { readonly t: (k: string, p?: Readonly<Record<string, string | number>>) => string; readonly stars: number; readonly setStars: (n: number) => void; readonly comment: string; readonly setComment: (s: string) => void; readonly onSend: () => void; readonly context: string; readonly required: boolean }): ReactNode {
  return (
    <>
      <p className="rt-bubble" id="rt-title">{t(context === "gift" ? "rate.titleGift" : "rate.title")}</p>
      <p className="rt-ask">{t("rate.ask")}</p>
      {required && <p className="rt-feel" data-testid="rate-required-hint">{t("rate.requiredHint")}</p>}
      <Stars value={stars} onPick={setStars} label={t("rate.ask")} />
      <p className="rt-feel" aria-live="polite">{stars > 0 ? t(`rate.star${String(stars)}`) : "\u00A0"}</p>
      {stars > 0 && (
        <div className="rt-more">
          <label className="rt-label" htmlFor="rt-comment">{t("rate.comment")}</label>
          <textarea id="rt-comment" className="rt-area" maxLength={1000} rows={3} value={comment} placeholder={t("rate.placeholder")} onChange={(e) => { setComment(e.currentTarget.value); }} data-testid="rate-comment" />
          <button type="button" className="hm-play rt-send" onClick={onSend} data-testid="rate-send">{t("rate.send")}</button>
        </div>
      )}
    </>
  );
}

/** Tư thế Chapy theo số sao: chưa chọn → vẫy tay; 1–2 → mếu; 3 → vẫy; 4–5 → vui sướng; gửi xong → vừa khóc vừa cúi chào. */
export function poseFor(step: Step, stars: number): string {
  if (step === "thanks") return "bow";
  if (stars === 0 || stars === 3) return "wave";
  return stars < 3 ? "cry" : "play";
}
const ORBIT = [0, 1, 2, 3, 4] as const;

/** Chapy giữa vòng sao: chưa chọn → 5 sao mờ xoay quanh; đã chọn N → N sao vàng sáng; mỗi lần đổi số sao Chapy nảy lên. */
function Mascot({ step, stars }: { readonly step: Step; readonly stars: number }): ReactNode {
  const pose = poseFor(step, stars);
  return (
    <div className={`rt-mascot rt-mascot--${pose}`} aria-hidden="true">
      {step !== "thanks" && ORBIT.map((i) => <span key={i} className={`rt-orbit rt-orbit--${String(i)}${stars === 0 || i < stars ? " is-on" : ""}${stars === 0 ? " is-idle" : ""}`}>★</span>)}
      <img key={pose} className="rt-chapy" src={`/mascot/chapy/pose-${pose}.svg`} alt="" width={150} height={144} />
    </div>
  );
}

/** Lời nhắn nhỏ khi định đóng. */
function Leaving({ t, onStay, onLater }: { readonly t: (k: string) => string; readonly onStay: () => void; readonly onLater: () => void }): ReactNode {
  return (
    <div className="rt-leave" role="alertdialog" aria-labelledby="rt-leave-text" data-testid="rate-leaving">
      <p id="rt-leave-text">{t("rate.leaving")}</p>
      <div className="rt-leave__btns">
        <button type="button" className="hm-play" onClick={onStay} data-testid="rate-stay">{t("rate.stay")}</button>
        <button type="button" className="cp-button" onClick={onLater} data-testid="rate-later">{t("rate.later")}</button>
      </div>
    </div>
  );
}

/** Tự hỏi: kiểm xem tài khoản này đã đánh giá chưa (bấm tay luôn hiện). */
function useAllowed(manual: boolean, accountKey: string, onClose: () => void): boolean {
  const [ok, setOk] = useState(manual);
  useEffect(() => {
    if (manual) return;
    const p = delightPrefs();
    void p.get(RATED_KEY).then((r) => { if (!hasRated(r, accountKey)) setOk(true); else onClose(); }, () => { setOk(true); });
  }, [manual, accountKey, onClose]);
  return ok;
}

/** Hộp đánh giá (tự động sau bài học đầu tiên = bắt buộc 1 lần/tài khoản, ẩn nút đóng; bấm tay = đóng được). */
export function RatingDialog({ context, manual, onClose }: { readonly context: string; readonly manual: boolean; readonly onClose: () => void }): ReactNode {
  const t = useZoneT(CATALOG);
  const account = useAccount();
  const accountKey = ratedKeyFor(account.kind === "learner" ? account.googleName : null);
  const required = !manual;
  const ref = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<Step>("ask");
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const allowed = useAllowed(manual, accountKey, onClose);
  useEffect(() => { const d = ref.current; if (allowed && d && !d.open) d.showModal(); }, [allowed]);
  useEffect(() => { if (step !== "thanks") return undefined; const id = setTimeout(onClose, THANKS_MS); return () => { clearTimeout(id); }; }, [step, onClose]);
  const later = (): void => { void delightPrefs().set(LATER_KEY, String(Date.now())).catch(() => undefined); onClose(); };
  const leave = (): void => { if (!required) setStep(step === "thanks" ? step : "leaving"); };
  const send = (): void => {
    setStep("sending");
    void api().then((m) => m.submitRating({ body: { stars, comment: comment.trim(), context: context.slice(0, 60) } })).then((r) => {
      if (!r.ok) { setStep("error"); return; }
      const p = delightPrefs();
      void p.get(RATED_KEY).then((cur) => p.set(RATED_KEY, markRated(cur, accountKey))).catch(() => undefined);
      setStep("thanks");
    }, () => { setStep("error"); });
  };
  if (!allowed) return null;
  return (
    <dialog ref={ref} className="rt-dialog" aria-labelledby="rt-title" onCancel={(e) => { e.preventDefault(); leave(); }} onClick={(e) => { if (e.target === ref.current) leave(); }} data-testid="rating-dialog">
      <div className="rt-card">
        {!required && <button type="button" className="rt-x" aria-label={t("rate.close")} onClick={leave} data-testid="rate-close">✕</button>}
        <Mascot step={step} stars={stars} />
        {step === "thanks" ? <p className="rt-bubble rt-bubble--thanks" id="rt-title" role="status">{t("rate.thanks")}</p>
          : <AskBody t={t} stars={stars} setStars={setStars} comment={comment} setComment={setComment} onSend={send} context={context} required={required} />}
        {step === "sending" && <p className="rt-feel" role="status">{t("rate.sending")}</p>}
        {step === "error" && <p className="rt-feel" role="alert">{t("rate.error")}</p>}
        {!required && step === "leaving" && <Leaving t={t} onStay={() => { setStep("ask"); }} onLater={later} />}
      </div>
    </dialog>
  );
}
