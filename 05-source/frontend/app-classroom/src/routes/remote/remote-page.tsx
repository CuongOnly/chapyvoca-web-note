/**
 * @file 05-source/frontend/app-classroom/src/routes/remote/remote-page.tsx
 * @purpose Trang /remote trên điện thoại: nhập mã 6 số → chờ máy chiếu cho phép → bảng điều khiển: thẻ học sinh, nút lớn ✓/Tiếp và Cảm ơn em, Quay lại, 6 ô xung phong, yên tĩnh, điểm tổ — nút chính ở vùng ngón cái, ≥ 56 px
 * @exports RemotePage
 * @reuses routes/remote/remote-link, app/shell-context
 * @standards MOB-01…09 (320–1024 px, safe area, 200% chữ, ô ≥ 56 px, wake lock), UX-01, rule 7, rule 8 (không chỉ màu)
 * @change openspec/changes/phone-remote
 */
import type { RemoteState } from "@classplay/schemas";
import { useEffect, useMemo, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import { useShell } from "../../app/shell-context";
import { POINTS } from "@classplay/domain";
import { createRemoteLink, type RemoteClient } from "./remote-link";
import "../classroom/classroom.css";
import "./remote.css";

/** Màn nhập mã. */
function CodeForm({ client, error }: { readonly client: RemoteClient; readonly error: string | undefined }): ReactNode {
  const { t } = useShell();
  const submit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const v = new FormData(e.currentTarget).get("code");
    if (typeof v === "string") client.join(v.replace(/\D/g, ""));
  };
  return (
    <form className="rm-card cp-stack" onSubmit={submit}>
      <h1>{t("remote.phone.title")}</h1>
      <p>{t("remote.phone.howTo")}</p>
      <label className="sync-field">{t("remote.phone.code")}<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" maxLength={7} required className="rm-code" data-testid="remote-code-input" /></label>
      <button type="submit" className="cp-button cp-button--primary rm-big">{t("remote.phone.connect")}</button>
      {error && <p className="sync-error" role="alert">{t("remote.phone.error." + error)}</p>}
    </form>
  );
}

/** Thẻ học sinh đang được gọi + điểm tổ. */
function StudentCard({ lesson }: { readonly lesson: RemoteState | null }): ReactNode {
  const { t } = useShell();
  const teams = lesson?.teams ?? [];
  return (
    <section className="rm-card rm-student" aria-live="polite">
      <span className="rm-label">{lesson?.game ?? t("remote.phone.noGame")}</span>
      <strong data-testid="remote-student">{lesson?.student?.name ?? t("remote.phone.nobody")}</strong>
      {teams.length > 0 && <span className="rm-teams">{teams.map((x) => `${x.name}: ${String(x.points)}`).join(" · ")}</span>}
    </section>
  );
}

/** Ô xung phong. */
function Tiles({ client, lesson }: { readonly client: RemoteClient; readonly lesson: RemoteState | null }): ReactNode {
  const { t } = useShell();
  const list = lesson?.volunteers ?? [];
  if (list.length === 0) return null;
  return (
    <div className="rm-tiles" role="group" aria-label={t("volunteer.title")}>
      {list.map((v) => <button key={v.id} type="button" className="cp-button rm-tile" onClick={() => { client.send({ type: "volunteer", studentId: v.id }); }}>✋ {v.name}</button>)}
    </div>
  );
}

/** Nút chính (vùng ngón cái): Quay lại, Cảm ơn em (khi chấm), ✓/Tiếp. */
function Actions({ client, judging }: { readonly client: RemoteClient; readonly judging: boolean }): ReactNode {
  const { t } = useShell();
  return (
    <div className="rm-actions">
      <button type="button" className="cp-button rm-big" onClick={() => { client.send({ type: "back" }); }}>◀ {t("remote.phone.back")}</button>
      {judging && <button type="button" className="cp-button rm-big" onClick={() => { client.send({ type: "thanks" }); }}>{t("lesson.thanks", { n: POINTS.participated })}</button>}
      <button type="button" className="cp-button cp-button--primary rm-big rm-main" onClick={() => { client.send({ type: judging ? "correct" : "next" }); }} data-testid="remote-main">
        {judging ? t("lesson.correct", { n: POINTS.correct }) : t("remote.phone.next") + " ▶"}
      </button>
    </div>
  );
}

/** Bảng điều khiển khi đã nối. */
function Controls({ client, lesson, awake }: { readonly client: RemoteClient; readonly lesson: RemoteState | null; readonly awake: boolean }): ReactNode {
  const { t } = useShell();
  const quiet = lesson?.quiet === true;
  return (
    <div className="rm-controls" data-testid="remote-controls">
      <StudentCard lesson={lesson} />
      <Tiles client={client} lesson={lesson} />
      <Actions client={client} judging={lesson?.phase === "judging"} />
      <button type="button" className="cp-button cp-button--quiet" aria-pressed={quiet} onClick={() => { client.send({ type: "quiet", on: !quiet }); }}>
        {quiet ? "🔇 " : "🔈 "}{t("remote.phone.quiet")}
      </button>
      {!awake && <p className="rm-note">{t("remote.phone.noWakeLock")}</p>}
    </div>
  );
}

/** Trang điều khiển trên điện thoại. */
export function RemotePage(): ReactNode {
  const { t } = useShell();
  const client = useMemo(() => createRemoteLink(), []);
  const s = useSyncExternalStore((l) => client.subscribe(l), () => client.getSnapshot());
  useEffect(() => () => { client.stop(); }, [client]);
  return (
    <main className="rm">
      {s.kind === "code" && <CodeForm client={client} error={s.error} />}
      {s.kind === "waiting" && <p className="rm-card" role="status" data-testid="remote-waiting">{t("remote.phone.waiting")} {t("remote.phone.confirm")} <strong className="rm-confirm">{s.confirm}</strong></p>}
      {s.kind === "ready" && <Controls client={client} lesson={s.lesson} awake={s.awake} />}
    </main>
  );
}
