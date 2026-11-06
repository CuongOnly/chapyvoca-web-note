/**
 * @file 05-source/frontend/app-classroom/src/features/remote-host/view.tsx
 * @purpose Thẻ "Điều khiển bằng điện thoại" (bảng thiết lập, không chiếu): bật → hiện mã 6 số + địa chỉ /remote; điện thoại xin vào → Cho phép / Từ chối; khi đã nối: lệnh điện thoại → lượt học (Next/Back = phím bút trình chiếu, ✓/Cảm ơn = chấm, xung phong, yên tĩnh); trạng thái tiết gửi xuống điện thoại
 * @exports RemoteHostCard, toRemoteState
 * @reuses remote-host/model, lesson-run (LessonRun, LessonSnapshot), app/shell-context
 * @standards UX-01 (một lần duyệt mỗi tiết), SEC-01 (chỉ tên gọi xuống điện thoại), rule 7, MOB
 * @change openspec/changes/phone-remote
 */
import type { RemoteCommand, RemoteState } from "@classplay/schemas";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useShell } from "../../app/shell-context";
import type { LessonRun, LessonSnapshot } from "../lesson-run";
import { createRemoteHost, type RemoteHost, type RemoteHostState } from "./model";
import "./remote-host.css";

/** Pha cho điện thoại. */
const phaseOf = (snap: LessonSnapshot | null): RemoteState["phase"] => (snap?.phase === "judging" || snap?.phase === "revealing" ? snap.phase : "idle");

/** Ảnh chụp tiết → trạng thái cho điện thoại (chỉ tên gọi, ≤ 6 ô, ≤ 8 tổ). */
export function toRemoteState(snap: LessonSnapshot | null, quiet: boolean, game: string | null): RemoteState {
  const student = snap?.student ? { name: snap.student.displayName } : null;
  const volunteers = (snap?.volunteers ?? []).slice(0, 6).map((s) => ({ id: s.id, name: s.displayName }));
  const teams = (snap?.teams ?? []).slice(0, 8).map((t) => ({ name: t.team.name, points: t.points }));
  return { phase: phaseOf(snap), quiet, game, student, volunteers, teams };
}

/** Phím của bút trình chiếu (game và thanh chấm đã nghe sẵn). */
const press = (key: "PageDown" | "PageUp"): void => { dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })); };

/** Nơi nhận lệnh: lượt học đang chạy + bật/tắt yên tĩnh. */
interface Target { readonly lesson: LessonRun | null; readonly setQuiet: (on: boolean) => void }

const judging = (t: Target): boolean => t.lesson?.getSnapshot().phase === "judging";

/** Bảng tra: mỗi lệnh một hành động (✓ ngoài lúc chấm = Next, như bút trình chiếu). */
const HANDLERS: { readonly [K in RemoteCommand["type"]]: (c: Extract<RemoteCommand, { type: K }>, t: Target) => void } = {
  next: () => { press("PageDown"); },
  back: () => { press("PageUp"); },
  correct: (_c, t) => { if (judging(t)) t.lesson?.send({ type: "CORRECT" }); else press("PageDown"); },
  thanks: (_c, t) => { if (judging(t)) t.lesson?.send({ type: "PARTICIPATED" }); },
  volunteer: (c, t) => { const s = t.lesson?.getSnapshot().volunteers.find((v) => v.id === c.studentId); if (s) t.lesson?.volunteer(s.id); },
  quiet: (c, t) => { t.setQuiet(c.on); },
};

/** Áp một lệnh từ điện thoại. */
function apply(c: RemoteCommand, t: Target): void {
  switch (c.type) {
    case "next": HANDLERS.next(c, t); break;
    case "back": HANDLERS.back(c, t); break;
    case "correct": HANDLERS.correct(c, t); break;
    case "thanks": HANDLERS.thanks(c, t); break;
    case "volunteer": HANDLERS.volunteer(c, t); break;
    case "quiet": HANDLERS.quiet(c, t); break;
  }
}

/** Mã + duyệt + đã nối (khi phòng đang mở). */
function RoomStatus({ s, host }: { readonly s: Extract<RemoteHostState, { code: string }>; readonly host: RemoteHost }): ReactNode {
  const { t } = useShell();
  return (
    <>
      <p className="rh-code">{t("remote.host.code")} <strong data-testid="remote-code">{s.code}</strong> · <span>{location.host}/remote</span></p>
      {s.kind === "asking" && (
        <div className="sync-row" role="alert">
          <span>{t("remote.host.asking")} {t("remote.host.confirm")} <strong className="rh-confirm" data-testid="remote-confirm">{s.confirm}</strong></span>
          <button type="button" className="cp-button cp-button--primary" onClick={() => { host.approve(true); }} data-testid="remote-approve">{t("remote.host.allow")}</button>
          <button type="button" className="cp-button cp-button--quiet" onClick={() => { host.approve(false); }}>{t("remote.host.deny")}</button>
        </div>
      )}
      {s.kind === "connected" && <p role="status">✓ {t("remote.host.connected")}</p>}
      <button type="button" className="cp-button cp-button--quiet" onClick={() => { host.stop(); }}>{t("remote.host.stop")}</button>
    </>
  );
}

/** Thẻ điều khiển bằng điện thoại. */
export function RemoteHostCard({ lesson, game }: { readonly lesson: LessonRun | null; readonly game: string | null }): ReactNode {
  const { t, state: shell, update } = useShell();
  const lessonRef = useRef(lesson); // lượt học mới nhất cho bộ áp lệnh (không tạo lại phòng khi đổi game)
  const updateRef = useRef(update); // update đổi danh tính mỗi lần đổi shell → đọc qua ref, host tạo MỘT lần
  const [host] = useState(() => createRemoteHost((c) => { apply(c, { lesson: lessonRef.current, setQuiet: (on) => { updateRef.current({ quiet: on }); } }); }));
  const s = useSyncExternalStore((l) => host.subscribe(l), () => host.getSnapshot());
  useEffect(() => () => { host.stop(); }, [host]);
  lessonRef.current = lesson;
  updateRef.current = update;
  useEffect(() => {
    if (s.kind !== "connected") return undefined;
    const push = (): void => { host.publish(toRemoteState(lesson?.getSnapshot() ?? null, shell.quiet, game)); };
    push();
    return lesson?.subscribe(push);
  }, [s.kind, lesson, shell.quiet, game, host]);
  return (
    <section className="cp-card cp-stack" aria-labelledby="rh-h" data-testid="remote-host">
      <h2 id="rh-h">{t("remote.host.title")}</h2>
      {(s.kind === "off" || s.kind === "error") && <>
        <p className="vol-hint">{t(s.kind === "error" ? "remote.host.error" : "remote.host.hint")}</p>
        <button type="button" className="cp-button" onClick={() => { host.start(); }} data-testid="remote-start">{t("remote.host.start")}</button>
      </>}
      {s.kind === "opening" && <p role="status">{t("sync.checking")}</p>}
      {"code" in s && <RoomStatus s={s} host={host} />}
    </section>
  );
}
