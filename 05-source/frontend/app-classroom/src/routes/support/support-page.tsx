/**
 * @file 05-source/frontend/app-classroom/src/routes/support/support-page.tsx
 * @purpose Trang Hỏi đáp Chapy (/hoi-dap): khách → mời đăng nhập; học viên → danh sách cuộc (bên trái, chấm chưa đọc, "Cuộc mới") + khung trò chuyện (bên phải); tự tải lại khi quay lại tab và mỗi 45 s lúc tab đang mở (thấy trả lời của người hỗ trợ)
 * @exports SupportPage
 * @reuses @classplay/api-client (getSupportThreads, getSupportThread), app/account, support/support-chat, site/{site-layout,site-link}, shell-context
 * @standards UX, WCAG (danh sách cuộc là nút có trạng thái), MOB (điện thoại: danh sách thu gọn trên khung chat), rule 5 (chỉ trang công khai), ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { getSupportThread, getSupportThreads } from "@classplay/api-client";
import type { SupportMessage, SupportThread } from "@classplay/schemas";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useAccount } from "../../app/account";
import { useSupportT as useT } from "./support-t";
import { SiteLayout } from "../site/site-layout";
import { SiteLink } from "../site/site-link";
import { SupportChat, type ChatState } from "./support-chat";
import "../home/home.css";
import "../learn/learn.css";
import "../account/account.css";
import "./support.css";

const REFRESH_MS = 5_000; // kiểu Messenger (add-launch-access): trả lời của đội ChapyVoca hiện sau vài giây; tab ẩn thì không hỏi
const EMPTY: ChatState = { thread: null, messages: [] };

/** Danh sách cuộc + cuộc đang mở. */
function useSupport(): { readonly threads: readonly SupportThread[]; readonly chat: ChatState; readonly view: number; readonly open: (id: string | null) => void; readonly refresh: () => void; readonly append: (id: string, extra: readonly SupportMessage[]) => void } {
  const [threads, setThreads] = useState<readonly SupportThread[]>([]);
  const [chat, setChat] = useState<ChatState>(EMPTY);
  const [openId, setOpenId] = useState<string | null>(null);
  const [view, setView] = useState(0); // đổi khi NGƯỜI HỌC chọn cuộc khác → dựng lại khung chat (cuộc mới vừa có mã thì không)
  const refresh = useCallback(() => {
    void getSupportThreads().then((r) => { if (r.ok) setThreads(r.value.threads); }, () => undefined);
    if (openId) void getSupportThread({ params: { id: openId } }).then((r) => { if (r.ok) setChat(r.value); }, () => undefined);
  }, [openId]);
  useEffect(() => {
    refresh();
    const tick = setInterval(() => { if (document.visibilityState === "visible") refresh(); }, REFRESH_MS);
    addEventListener("focus", refresh);
    return () => { clearInterval(tick); removeEventListener("focus", refresh); };
  }, [refresh]);
  const open = (id: string | null): void => { setOpenId(id); setView((v) => v + 1); if (!id) setChat(EMPTY); };
  const append = (id: string, extra: readonly SupportMessage[]): void => { setChat((c) => ({ thread: c.thread, messages: [...c.messages, ...extra] })); setOpenId(id); };
  return { threads, chat, view, open, refresh, append };
}

/** Danh sách cuộc. */
function ThreadList({ threads, current, onOpen }: { readonly threads: readonly SupportThread[]; readonly current: string | null; readonly onOpen: (id: string | null) => void }): ReactNode {
  const t = useT();
  return (
    <nav className="sp-threads" aria-label={t("support.threads")}>
      <button type="button" className="hm-play sp-new" onClick={() => { onOpen(null); }} data-testid="support-new">＋ {t("support.newChat")}</button>
      <ul>
        {threads.map((x) => (
          <li key={x.id}>
            <button type="button" className="sp-thread" aria-current={x.id === current ? "true" : undefined} onClick={() => { onOpen(x.id); }}>
              <span className="sp-thread__title">{x.unread && <span className="sp-dot" aria-label={t("support.unread")} />}{x.title}</span>
              <span className="sp-thread__preview">{x.preview ?? ""}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Học viên đã đăng nhập. */
function LearnerSupport(): ReactNode {
  const s = useSupport();
  return (
    <div className="sp-layout">
      <ThreadList threads={s.threads} current={s.chat.thread?.id ?? null} onOpen={s.open} />
      <SupportChat key={s.view} chat={s.chat} onChanged={(id, extra) => { s.append(id, extra); s.refresh(); }} />
    </div>
  );
}

/** Trang Hỏi đáp. */
export function SupportPage(): ReactNode {
  const t = useT();
  const account = useAccount();
  return (
    <SiteLayout testId="support-ready">
      <div className="hm-hello"><h1 className="hm-h1">{t("support.title")}</h1><p className="hm-lead">{t("support.lead")}</p></div>
      {account.kind === "learner" ? <LearnerSupport /> : account.kind === "guest" ? (
        <section className="ln-panel ac-card"><p>{t("support.signIn")}</p><SiteLink href="/ca-nhan" className="hm-play">{t("league.join")}</SiteLink></section>
      ) : <p className="ln-msg" role="status">{t("learn.loading")}</p>}
    </SiteLayout>
  );
}
