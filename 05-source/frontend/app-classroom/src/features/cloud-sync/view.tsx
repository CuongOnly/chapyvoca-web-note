/**
 * @file 05-source/frontend/app-classroom/src/features/cloud-sync/view.tsx
 * @purpose Thẻ "Đồng bộ lên máy chủ": KHÔNG tự gọi mạng — giáo viên bấm "Kết nối" mới kiểm phiên; đăng nhập trong thẻ; "Đồng bộ ngay" gửi hàng đợi; bị khoá khi đang chơi hoặc trình chiếu (rule 5); offline → nói rõ, app vẫn chạy
 * @exports CloudSyncCard
 * @reuses api-client (getClasses, flushOutbox, signOut, toUserMessageKey), storage (Repos), cloud-sync/sign-in-form, app/shell-context
 * @standards rule 5 (chỉ gọi mạng khi giáo viên bấm, không trong lúc chơi), UX-01, ALG-11, rule 7
 * @change openspec/changes/sync-v1
 */
import { flushOutbox, getClasses, signOut, toUserMessageKey } from "@classplay/api-client";
import type { Repos } from "@classplay/storage";
import { useState, type ReactNode } from "react";
import { useShell } from "../../app/shell-context";
import { SignInForm } from "./sign-in-form";

type State = "idle" | "checking" | "offline" | "signedOut" | "ready" | "syncing";
const UNAUTHORIZED = 401;
const FORBIDDEN = 403;

/** Nút Đồng bộ ngay + Đăng xuất. */
function SyncActions(p: { readonly syncing: boolean; readonly busy: boolean; readonly onSync: () => void; readonly onLeave: () => void }): ReactNode {
  const { t } = useShell();
  return (
    <div className="sync-row">
      <button type="button" className="cp-button cp-button--primary" disabled={p.busy || p.syncing} onClick={p.onSync} data-testid="sync-now">
        {t(p.syncing ? "sync.syncing" : "sync.now")}
      </button>
      <button type="button" className="cp-button cp-button--quiet" onClick={p.onLeave}>{t("sync.signOut")}</button>
    </div>
  );
}

/** Thẻ đồng bộ; `busy` = đang có game chạy hoặc đang trình chiếu. */
export function CloudSyncCard({ repos, busy }: { readonly repos: Repos; readonly busy: boolean }): ReactNode {
  const { t } = useShell();
  const [state, setState] = useState<State>("idle");
  const [note, setNote] = useState("");
  const check = (): void => {
    if (!navigator.onLine) { setState("offline"); return; }
    setState("checking");
    void getClasses().then((r) => { setState(r.ok ? "ready" : r.error.status === UNAUTHORIZED || r.error.status === FORBIDDEN ? "signedOut" : "offline"); });
  };
  const sync = (): void => {
    setState("syncing");
    setNote("");
    void flushOutbox(repos).then((r) => {
      setState("ready");
      setNote(r.ok ? t("sync.done", { sent: r.value.sent }) : t(r.error.status === UNAUTHORIZED ? "error.auth.required" : toUserMessageKey(r.error)));
    });
  };
  const leave = (): void => { void signOut().then(() => { setState("idle"); }); };
  return (
    <section className="cp-card cp-stack" aria-labelledby="sync-h" data-testid="cloud-sync">
      <h2 id="sync-h">{t("sync.title")}</h2>
      {busy && <p className="sync-busy">{t("sync.busy")}</p>}
      {(state === "idle" || state === "offline") && <>
        {state === "offline" && <p>{t("sync.offline")}</p>}
        <button type="button" className="cp-button" disabled={busy} onClick={check} data-testid="sync-connect">{t("sync.connect")}</button>
      </>}
      {state === "checking" && <p role="status">{t("sync.checking")}</p>}
      {state === "signedOut" && <SignInForm onDone={check} disabled={busy} />}
      {(state === "ready" || state === "syncing") && <SyncActions syncing={state === "syncing"} busy={busy} onSync={sync} onLeave={leave} />}
      <p role="status" aria-live="polite">{note}</p>
    </section>
  );
}
