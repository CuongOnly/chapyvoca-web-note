/**
 * @file 05-source/frontend/app-classroom/src/routes/support/support-chat.tsx
 * @purpose Khung trò chuyện một cuộc hỏi đáp (kiểu AI Studio 2026): bong bóng học viên (phải) / Chapy (trái, avatar, nguồn trích dẫn là link nội bộ) / Hỗ trợ viên (trái, nhãn riêng); dải Quick Prompt Chips 1 chạm khi mở cuộc mới; ô nhập (Enter gửi, Shift+Enter xuống dòng, ≤ 1000 ký tự)
 * @exports SupportChat, ChatState
 * @reuses @classplay/api-client (askChapy, requestHuman), site/site-link, shell-context, support/support-rating (👍/👎)
 * @standards SEC (chữ thường — không innerHTML), UX (một hành động chính), WCAG (role=log, aria-live, nhãn), MOB (ô nhập & chip ≥ 48 px), ADR-0018
 * @change openspec/changes/redesign-2026-bento-ui
 */
import { askChapy, requestHuman } from "@classplay/api-client";
import type { SupportMessage, SupportThread } from "@classplay/schemas";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { SiteLink } from "../site/site-link";
import { RateBar } from "./support-rating";

/** Cuộc đang mở. */
export interface ChatState { readonly thread: SupportThread | null; readonly messages: readonly SupportMessage[] }
type Ai = "ok" | "off" | "quota" | "error";
const MAX_LEN = 1000;
const QUICK_CHIP_KEYS = ["support.chip.0", "support.chip.1", "support.chip.2", "support.chip.3"] as const;

/** Một bong bóng. */
function Bubble({ m }: { readonly m: SupportMessage }): ReactNode {
  const t = useT();
  return (
    <li className={`sp-msg sp-msg--${m.role}`}>
      {m.role !== "user" && <img src="/brand/chapy-256.webp" width="36" height="36" alt="" className="sp-avatar" aria-hidden="true" />}
      <div className="sp-bubble">
        {m.role === "admin" && <span className="sp-who">{t("support.staff")}</span>}
        <p className="sp-text">{m.body}</p>
        {m.sources.length > 0 && (
          <span className="sp-sources" aria-label={t("support.sources")}>
            {m.sources.map((s) => <SiteLink key={s.kind + s.label} href={s.href} className="sp-source">📖 {s.label}</SiteLink>)}
          </span>
        )}
        <RateBar m={m} />
      </div>
    </li>
  );
}

/** Dải câu hỏi gợi ý nhanh 1 chạm khi mở cuộc trò chuyện trống. */
function QuickPrompts({ disabled, onPick }: { readonly disabled: boolean; readonly onPick: (q: string) => void }): ReactNode {
  const t = useT();
  return (
    <div className="sp-prompts" data-testid="support-quick-prompts">
      <span className="sp-prompts__label">✦ {t("support.quickTitle")}</span>
      <div className="sp-prompts__list">
        {QUICK_CHIP_KEYS.map((k, i) => {
          const q = t(k);
          return (
            <button key={k} type="button" className="ln-chip sp-chip" disabled={disabled} onClick={() => { onPick(q); }} data-testid={`support-chip-${String(i)}`}>
              {q}
            </button>
          );
        })}
      </div>
    </div>
  );
}

type OnChanged = (threadId: string, extra: readonly SupportMessage[]) => void;

/** Gửi câu hỏi: trạng thái bận, trạng thái AI, lượt còn lại. */
function useAsk(chat: ChatState, onChanged: OnChanged) {
  const [busy, setBusy] = useState(false);
  const [ai, setAi] = useState<Ai | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const send = async (message: string): Promise<boolean> => {
    setBusy(true);
    const r = await askChapy({ body: { threadId: chat.thread?.id ?? null, message } }).catch(() => null);
    setBusy(false);
    if (!r?.ok) { setAi("error"); return false; }
    setAi(r.value.ai);
    setLeft(r.value.quotaLeft);
    onChanged(r.value.threadId, [{ id: -1, role: "user", body: message, sources: [], at: "" }, ...(r.value.answer ? [r.value.answer] : [])]);
    return true;
  };
  return { busy, ai, left, send };
}

/** Chân khung: lượt còn lại / ghi chú riêng tư + gặp người hỗ trợ. */
function ChatFoot({ thread, left, onHuman }: { readonly thread: SupportThread | null; readonly left: number | null; readonly onHuman: () => void }): ReactNode {
  const t = useT();
  return (
    <div className="sp-foot">
      <span className="hm-note">{left !== null ? t("support.left", { n: left }) : t("support.privacy")}</span>
      {thread && thread.status !== "needs_human" && <button type="button" className="cp-button" onClick={onHuman} data-testid="support-human">🙋 {t("support.human")}</button>}
      {thread?.status === "needs_human" && <span className="ac-tag">{t("support.waiting")}</span>}
    </div>
  );
}

/** Khung trò chuyện; `onChanged(threadId, tin mới)` sau mỗi lần gửi để trang tải lại. */
export function SupportChat({ chat, onChanged }: { readonly chat: ChatState; readonly onChanged: OnChanged }): ReactNode {
  const t = useT();
  const [text, setText] = useState("");
  const a = useAsk(chat, onChanged);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [chat.messages.length, a.busy]);
  const send = async (e?: FormEvent): Promise<void> => {
    e?.preventDefault();
    const message = text.trim();
    if (!message || a.busy) return;
    setText("");
    if (!(await a.send(message))) setText(message);
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>): void => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } };
  const human = (): void => { if (chat.thread) { const id = chat.thread.id; void requestHuman({ params: { id } }).catch(() => null).then(() => { onChanged(id, []); }); } };
  return (
    <section className="sp-chat" aria-label={chat.thread?.title ?? t("support.newChat")}>
      <ol className="sp-log" role="log" aria-live="polite" data-testid="support-log">
        {chat.messages.length === 0 && (
          <li className="sp-hello">
            <img src="/brand/chapy-256.webp" width="96" height="96" alt="" />
            <p>{t("support.hello")}</p>
            <QuickPrompts disabled={a.busy} onPick={(q) => { void a.send(q); }} />
          </li>
        )}
        {chat.messages.map((m, i) => <Bubble key={`${String(m.id)}-${String(i)}`} m={m} />)}
        {a.busy && <li className="sp-msg sp-msg--assistant"><img src="/brand/chapy-256.webp" width="36" height="36" alt="" className="sp-avatar" /><div className="sp-bubble sp-typing" role="status">{t("support.typing")}</div></li>}
      </ol>
      <div ref={end} />
      {a.ai && a.ai !== "ok" && <p className="sp-note" role="status" data-testid="support-ai-state">{t(`support.ai.${a.ai}`)}</p>}
      <form className="sp-form" onSubmit={(e) => { void send(e); }}>
        <textarea className="sp-input" rows={2} maxLength={MAX_LEN} value={text} placeholder={t("support.placeholder")} aria-label={t("support.placeholder")} onChange={(e) => { setText(e.target.value); }} onKeyDown={onKey} data-testid="support-input" />
        <button type="submit" className="hm-play" disabled={a.busy || !text.trim()} data-testid="support-send">{t("support.send")}</button>
      </form>
      <ChatFoot thread={chat.thread} left={a.left} onHuman={human} />
    </section>
  );
}
