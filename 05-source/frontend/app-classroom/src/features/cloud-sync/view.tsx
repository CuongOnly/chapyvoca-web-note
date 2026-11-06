/**
 * @file 05-source/frontend/app-classroom/src/features/cloud-sync/view.tsx
 * @purpose Thẻ "Đồng bộ lên máy chủ": kiểm phiên (giáo viên đã đăng nhập?), đăng nhập ngay trong thẻ, bấm Đồng bộ → gửi hàng đợi sự kiện (không trong lúc chơi), báo số đã gửi; không có máy chủ / offline → nói rõ, app vẫn chạy bình thường
 * @exports CloudSyncCard
 * @reuses api-client (getClasses, flushOutbox, signOut, toUserMessageKey), storage (Repos), cloud-sync/sign-in-form, app/shell-context
 * @standards rule 5 (chỉ gọi mạng khi giáo viên bấm), UX-01 (một thao tác), ALG-11, rule 7
 * @change openspec/changes/sync-v1
 */
import { flushOutbox, getClasses, signOut, toUserMessageKey } from "@classplay/api-client";
import type { Repos } from "@classplay/storage";
import { useEffect, useState, type ReactNode } from "react";
import { useShell } from "../../app/shell-context";
import { SignInForm } from "./sign-in-form";

type State = "checking" | "offline" | "signedOut" | "ready" | "syncing";
const UNAUTHORIZED = 401;

/** Thẻ đồng bộ. */
export function CloudSyncCard({ repos }: { readonly repos: Repos }): ReactNode {
  const { t } = useShell();
  const [state, setState] = useState<State>("checking");
  const [note, setNote] = useState("");
  const check = (): void => {
    if (!navigator.onLine) { setState("offline"); return; }
    void getClasses().then((r) => { setState(r.ok ? "ready" : r.error.status === UNAUTHORIZED || r.error.status === 403 ? "signedOut" : "offline"); });
  };
  useEffect(check, []);
  const sync = (): void => {
    setState("syncing");
    setNote("");
    void flushOutbox(repos).then((r) => {
      setState("ready");
      setNote(r.ok ? t("sync.done", { sent: r.value.sent }) : t(r.error.status === UNAUTHORIZED ? "error.auth.required" : toUserMessageKey(r.error)));
    });
  };
  const leave = (): void => { void signOut().then(() => { setState("signedOut"); }); };
  return (
    <section className="cp-card cp-stack" aria-labelledby="sync-h" data-testid="cloud-sync">
      <h2 id="sync-h">{t("sync.title")}</h2>
      {state === "checking" && <p role="status">{t("sync.checking")}</p>}
      {state === "offline" && <p>{t("sync.offline")}</p>}
      {state === "signedOut" && <SignInForm onDone={check} />}
      {(state === "ready" || state === "syncing") && (
        <div className="sync-row">
          <button type="button" className="cp-button cp-button--primary" disabled={state === "syncing"} onClick={sync} data-testid="sync-now">
            {t(state === "syncing" ? "sync.syncing" : "sync.now")}
          </button>
          <button type="button" className="cp-button cp-button--quiet" onClick={leave}>{t("sync.signOut")}</button>
        </div>
      )}
      <p role="status" aria-live="polite">{note}</p>
    </section>
  );
}
