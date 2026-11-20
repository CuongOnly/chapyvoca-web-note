/**
 * @file 05-source/frontend/app-admin/src/support/inbox-page.tsx
 * @purpose Hộp thư hỗ trợ kiểu Messenger cho quản trị: số liệu đánh giá 👍/👎 + lọc (cần người / cần xem lại vì "chưa đúng" / tất cả / đang mở / đã xử lý), nhãn đánh giá trên từng câu trả lời + danh sách cuộc (tên hiển thị học viên, tin cuối, chấm chưa đọc) bên trái; cuộc đang mở bên phải (tin học viên / Chapy / hỗ trợ viên, nguồn), ô trả lời, đánh dấu đã xử lý / mở lại, xoá; tự tải lại mỗi 30 s
 * @exports InboxPage
 * @reuses @classplay/api-client (getSupportInbox, getAdminSupportThread, adminSupportReply, adminSupportStatus, adminSupportDelete), i18n/t
 * @standards SEC (chữ thường — không innerHTML), WCAG (danh sách nút có trạng thái, role=log), MOB, ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { adminSupportDelete, adminSupportReply, adminSupportStatus, getAdminSupportThread, getSupportInbox } from "@classplay/api-client";
import type { SupportMessage, SupportThread } from "@classplay/schemas";
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { t } from "../i18n/t";
import { RatingSummary } from "./rating-summary";

type Filter = "all" | "needs_human" | "needs_review" | "open" | "handled";
const FILTERS: readonly Filter[] = ["needs_human", "needs_review", "all", "open", "handled"];
const REFRESH_MS = 8_000; // kiểu Messenger (add-launch-access): tin học viên hiện sau vài giây; tab ẩn thì không hỏi
interface Open { readonly thread: SupportThread; readonly messages: readonly SupportMessage[] }

/** Danh sách + cuộc đang mở + tải lại định kỳ. */
function useInbox(filter: Filter) {
  const [threads, setThreads] = useState<readonly SupportThread[]>([]);
  const [open, setOpen] = useState<Open | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [version, setVersion] = useState(0); // đổi mỗi lần tải lại → dải số liệu đánh giá làm mới theo
  const load = useCallback(() => {
    setVersion((v) => v + 1);
    void getSupportInbox({ query: { status: filter } }).then((r) => { if (r.ok) setThreads(r.value.threads); }, () => undefined);
    if (openId) void getAdminSupportThread({ params: { id: openId } }).then((r) => { setOpen(r.ok ? r.value : null); }, () => undefined);
  }, [filter, openId]);
  useEffect(() => {
    load();
    const tick = setInterval(() => { if (document.visibilityState === "visible") load(); }, REFRESH_MS);
    return () => { clearInterval(tick); };
  }, [load]);
  useEffect(() => { // số cuộc chưa đọc lên tiêu đề tab: quản trị mở tab khác vẫn thấy có tin mới
    const unread = threads.filter((x) => x.unread).length;
    document.title = unread > 0 ? `(${String(unread)}) ${t("admin.title")}` : t("admin.title");
  }, [threads]);
  return { threads, open, version, select: setOpenId, load, close: () => { setOpenId(null); setOpen(null); } };
}

/** Một tin. */
function Message({ m }: { readonly m: SupportMessage }): ReactNode {
  return (
    <li className={`ad-msg ad-msg--${m.role}`}>
      <span className="ad-msg__who">{t(`admin.support.role.${m.role}`)}</span>
      <p className="ad-msg__text">{m.body}</p>
      {m.sources.length > 0 && <p className="ad-meta">📖 {m.sources.map((s) => s.label).join(" · ")}</p>}
      {m.rating === 1 && <span className="ad-rating ad-rating--up">👍 {t("admin.rating.up")}</span>}
      {m.rating === -1 && <span className="ad-rating ad-rating--down">👎 {t("admin.rating.down")}</span>}
    </li>
  );
}

/** Cuộc đang mở + trả lời + thao tác. */
function Thread({ o, onDone }: { readonly o: Open; readonly onDone: (closed?: boolean) => void }): ReactNode {
  const [error, setError] = useState("");
  const id = o.thread.id;
  const reply = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const form = e.currentTarget;
    const body = new FormData(form).get("body");
    if (typeof body !== "string" || !body.trim()) return;
    void adminSupportReply({ params: { id }, body: { body } }).then((r) => { if (r.ok) { form.reset(); setError(""); onDone(); } else setError(t("admin.support.error")); });
  };
  const status = (s: SupportThread["status"]): void => { void adminSupportStatus({ params: { id }, body: { status: s } }).then(() => { onDone(); }); };
  const remove = (): void => { if (confirm(t("admin.support.confirmDelete"))) void adminSupportDelete({ params: { id } }).then(() => { onDone(true); }); };
  return (
    <section className="ad-card ad-thread" aria-label={o.thread.title}>
      <header className="ad-thread__head"><strong>{o.thread.learnerName}</strong><span className="ad-meta">{t(`admin.support.status.${o.thread.status}`)}</span></header>
      <ol className="ad-log" role="log">{o.messages.map((m) => <Message key={m.id} m={m} />)}</ol>
      <form className="ad-form" onSubmit={reply}>
        <label>{t("admin.support.reply")}<textarea name="body" rows={3} maxLength={4000} className="ad-textarea" required /></label>
        {error && <p className="ad-error" role="alert">{error}</p>}
        <div className="ad-inline">
          <button type="submit" className="cp-button cp-button--primary">{t("admin.support.send")}</button>
          {o.thread.status !== "handled" ? <button type="button" className="cp-button" onClick={() => { status("handled"); }}>✓ {t("admin.support.markHandled")}</button> : <button type="button" className="cp-button" onClick={() => { status("open"); }}>{t("admin.support.reopen")}</button>}
          <button type="button" className="cp-button ad-ghost" onClick={remove}>{t("admin.support.delete")}</button>
        </div>
      </form>
    </section>
  );
}

/** Hộp thư hỗ trợ. */
export function InboxPage(): ReactNode {
  const [filter, setFilter] = useState<Filter>("needs_human");
  const box = useInbox(filter);
  return (
    <section className="ad-stack" aria-labelledby="ad-inbox-h">
      <h1 id="ad-inbox-h">{t("admin.tab.support")}</h1>
      <RatingSummary version={box.version} onReview={() => { setFilter("needs_review"); }} />
      <div className="ad-inline" role="radiogroup" aria-label={t("admin.support.filter")}>
        {FILTERS.map((f) => <button key={f} type="button" role="radio" aria-checked={filter === f} className="cp-button" onClick={() => { setFilter(f); }}>{t(`admin.support.filter.${f}`)}</button>)}
      </div>
      <div className="ad-inbox">
        <ul className="ad-threads">
          {box.threads.length === 0 && <li className="ad-meta">{t("admin.support.empty")}</li>}
          {box.threads.map((x) => (
            <li key={x.id}><button type="button" className="ad-threads__item" aria-current={box.open?.thread.id === x.id ? "true" : undefined} onClick={() => { box.select(x.id); }}>
              <span className="ad-threads__name">{x.unread && <span className="ad-dot" aria-label={t("admin.support.unread")} />}{x.learnerName}</span>
              <span className="ad-threads__title">{x.title}</span><span className="ad-meta">{x.preview ?? ""}</span>
              {x.needsReview && <span className="ad-rating ad-rating--down">⚑ {t("admin.rating.review")}</span>}
            </button></li>
          ))}
        </ul>
        {box.open ? <Thread o={box.open} onDone={(closed) => { if (closed) box.close(); box.load(); }} /> : <p className="ad-card ad-center">{t("admin.support.pick")}</p>}
      </div>
    </section>
  );
}
