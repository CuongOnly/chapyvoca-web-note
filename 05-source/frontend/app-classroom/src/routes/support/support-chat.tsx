/**
 * @file 05-source/frontend/app-classroom/src/routes/support/support-chat.tsx
 * @purpose Khung trò chuyện một cuộc hỏi đáp (kiểu AI Studio 2026): bong bóng học viên (phải) / Chapy (trái, avatar, nguồn trích dẫn là link nội bộ) / Hỗ trợ viên (trái, nhãn riêng); dải Quick Prompt Chips 1 chạm khi mở cuộc mới; ô nhập (Enter gửi, Shift+Enter xuống dòng, ≤ 1000 ký tự)
 * @exports SupportChat, ChatState
 * @reuses @classplay/api-client (askChapy, requestHuman), site/site-link, shell-context, support/support-rating (👍/👎)
 * @standards SEC (chữ thường — không innerHTML), UX (một hành động chính), WCAG (role=log, aria-live, nhãn), MOB (ô nhập & chip ≥ 48 px), ADR-0018
 * @change openspec/changes/redesign-2026-bento-ui
 */
import { askChapy, requestHuman, sendSupportMessage } from "@classplay/api-client";
import type { SupportMessage, SupportThread } from "@classplay/schemas";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { useSupportT as useT } from "./support-t";
import { SiteLink } from "../site/site-link";
import { ConsentCheck } from "../shared/consent-check";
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

/** Nhắn với ai: Chapy (AI trả lời liền) hay đội ChapyVoca (người thật, vào thẳng hộp thư quản trị). */
export type ChatMode = "chapy" | "team";

/** Chọn người nhận tin (kiểu Messenger). */
function ModePicker({ mode, onMode }: { readonly mode: ChatMode; readonly onMode: (m: ChatMode) => void }): ReactNode {
  const t = useT();
  return (
    <div className="sp-mode" role="radiogroup" aria-label={t("support.modeLabel")}>
      {(["chapy", "team"] as const).map((m) => (
        <button key={m} type="button" role="radio" aria-checked={mode === m} className="sp-mode__btn" onClick={() => { onMode(m); }} data-testid={`support-mode-${m}`}>
          <span className="sp-mode__icon" aria-hidden="true">{m === "chapy" ? "🐹" : "💬"}</span>
          <span><b>{t(`support.mode.${m}`)}</b><small>{t(`support.mode.${m}.hint`)}</small></span>
        </button>
      ))}
    </div>
  );
}

/** Gửi tin cho đội ChapyVoca (không qua AI). */
async function sendToTeam(chat: ChatState, message: string, onChanged: OnChanged): Promise<boolean> {
  const r = await sendSupportMessage({ body: { threadId: chat.thread?.id ?? null, message } }).catch(() => null);
  if (!r?.ok) return false;
  onChanged(r.value.threadId, [{ id: -1, role: "user", body: message, sources: [], at: "" }]);
  return true;
}

/** Gửi câu hỏi: trạng thái bận, trạng thái AI, lượt còn lại. */
function useAsk(chat: ChatState, onChanged: OnChanged, mode: ChatMode) {
  const [busy, setBusy] = useState(false);
  const [ai, setAi] = useState<Ai | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  const send = async (message: string): Promise<boolean> => {
    setBusy(true);
    if (mode === "team") { const ok = await sendToTeam(chat, message, onChanged); setBusy(false); if (!ok) setAi("error"); return ok; }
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

/** Lời chào khi cuộc còn trống (theo người nhận). */
function Hello({ mode, busy, onPick }: { readonly mode: ChatMode; readonly busy: boolean; readonly onPick: (q: string) => void }): ReactNode {
  const t = useT();
  return (
    <li className="sp-hello">
      <img src="/brand/chapy-256.webp" width="96" height="96" alt="" />
      <p>{t(mode === "team" ? "support.helloTeam" : "support.hello")}</p>
      {mode === "chapy" && <QuickPrompts disabled={busy} onPick={onPick} />}
    </li>
  );
}

/** Chapy đang gõ. */
function Typing(): ReactNode {
  const t = useT();
  return <li className="sp-msg sp-msg--assistant"><img src="/brand/chapy-256.webp" width="36" height="36" alt="" className="sp-avatar" /><div className="sp-bubble sp-typing" role="status">{t("support.typing")}</div></li>;
}

/** Chuyển cuộc đang mở sang người hỗ trợ (cuộc mới thì tin kế tiếp tự đi tới đội ChapyVoca). */
function askHuman(thread: SupportThread | null, onChanged: OnChanged): void {
  if (!thread) return;
  const id = thread.id;
  void requestHuman({ params: { id } }).catch(() => null).then(() => { onChanged(id, []); });
}

/** Lời nhắn trạng thái của Chapy AI (bảo trì / hết lượt / lỗi). */
function AiNote({ ai }: { readonly ai: Ai | null }): ReactNode {
  const t = useT();
  return ai && ai !== "ok" ? <p className="sp-note" role="status" data-testid="support-ai-state">{t(`support.ai.${ai}`)}</p> : null;
}

/** Đọc gói tư vấn từ `?goi=` (chỉ chữ thường an toàn, ≤ 60 ký tự) khi chuyển từ bảng gói tham khảo sang. */
function inquiryFromUrl(): string {
  if (typeof location === "undefined") return "";
  const raw = new URLSearchParams(location.search).get("goi") ?? "";
  return raw.replace(/[<>]/gu, "").trim().slice(0, 60);
}

/** Ô soạn tin: Enter gửi, Shift+Enter xuống dòng; gửi lỗi → trả lại chữ đã gõ. */
function useComposer(a: { readonly busy: boolean; readonly send: (m: string) => Promise<boolean> }, initial = "") {
  const [text, setText] = useState(initial);
  const send = async (e?: FormEvent): Promise<void> => {
    e?.preventDefault();
    const message = text.trim();
    if (!message || a.busy) return;
    setText("");
    if (!(await a.send(message))) setText(message);
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>): void => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } };
  return { text, setText, send, onKey };
}

/** Khung nhập tin + ô đồng ý tự nguyện (Luật BVDLCN 91/2025/QH15). */
function ChatComposer({ agreed, setAgreed, busy, hint, composer }: {
  readonly agreed: boolean; readonly setAgreed: (v: boolean) => void; readonly busy: boolean; readonly hint: string;
  readonly composer: ReturnType<typeof useComposer>;
}): ReactNode {
  const t = useT();
  const submit = (e?: FormEvent): void => {
    if (!agreed) { e?.preventDefault(); return; }
    void import("../../app/api-zone").then((m) => m.recordConsent({ body: { purpose: "support", policyVersion: "2026-12" } })).catch(() => undefined);
    void composer.send(e);
  };
  return (
    <>
      <ConsentCheck id="support-consent" checked={agreed} onChange={setAgreed} />
      <form className="sp-form" onSubmit={submit}>
        <textarea className="sp-input" rows={2} maxLength={MAX_LEN} value={composer.text} placeholder={hint} aria-label={hint} onChange={(e) => { composer.setText(e.target.value); }} onKeyDown={(e) => { if (agreed) composer.onKey(e); }} data-testid="support-input" />
        <button type="submit" className="hm-play" disabled={!agreed || busy || !composer.text.trim()} data-testid="support-send">{t("support.send")}</button>
      </form>
    </>
  );
}

/** Chế độ và tin nhắn mặc định khi mở khung chat (ưu tiên ?goi= từ bảng gói tham khảo). */
function initialChat(thread: SupportThread | null): { readonly mode: ChatMode; readonly text: string } {
  const goi = inquiryFromUrl();
  if (goi) return { mode: "team", text: `Mình muốn tư vấn mở rộng lộ trình: ${goi}` };
  return { mode: thread?.status === "needs_human" ? "team" : "chapy", text: "" };
}

/** Khung trò chuyện; `onChanged(threadId, tin mới)` sau mỗi lần gửi để trang tải lại. */
export function SupportChat({ chat, onChanged }: { readonly chat: ChatState; readonly onChanged: OnChanged }): ReactNode {
  const t = useT();
  const [init] = useState(() => initialChat(chat.thread));
  const [mode, setMode] = useState<ChatMode>(init.mode);
  const [agreed, setAgreed] = useState(false);
  const a = useAsk(chat, onChanged, mode);
  const composer = useComposer(a, init.text);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [chat.messages.length, a.busy]);
  const human = (): void => { setMode("team"); askHuman(chat.thread, onChanged); };
  const hint = t(mode === "team" ? "support.placeholderTeam" : "support.placeholder");
  return (
    <section className="sp-chat" aria-label={chat.thread?.title ?? t("support.newChat")}>
      <ModePicker mode={mode} onMode={setMode} />
      <ol className="sp-log" role="log" aria-live="polite" data-testid="support-log">
        {chat.messages.length === 0 && <Hello mode={mode} busy={a.busy || !agreed} onPick={(q) => { if (agreed) void a.send(q); }} />}
        {chat.messages.map((m, i) => <Bubble key={`${String(m.id)}-${String(i)}`} m={m} />)}
        {a.busy && mode === "chapy" && <Typing />}
      </ol>
      <div ref={end} />
      <AiNote ai={a.ai} />
      <ChatComposer agreed={agreed} setAgreed={setAgreed} busy={a.busy} hint={hint} composer={composer} />
      <ChatFoot thread={chat.thread} left={a.left} onHuman={human} />
    </section>
  );
}
