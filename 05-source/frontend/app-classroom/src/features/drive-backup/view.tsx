/**
 * @file 05-source/frontend/app-classroom/src/features/drive-backup/view.tsx
 * @purpose Thẻ "Sao lưu ảnh lên Google Drive" ở bảng thiết lập (ADR-0020 §5): ẩn khi chưa cấu hình mã client; khoá khi đang chiếu / đang chơi; chỉ khi bấm mới nạp Google (drive-client nạp lười); báo tiến độ x/y bằng thanh + chữ (role=status); lỗi nói rõ cách xử lý
 * @exports DriveBackupCard
 * @reuses drive-logic (clientIdOf), drive-client (nạp lười), app/shell-context (useT)
 * @standards rule 5 (ngoại lệ có kiểm soát), UX-01, MOB (≥ 48 px), WCAG (aria-live)
 * @change openspec/changes/add-drive-backup
 */
import { useState, type ReactNode } from "react";
import { useT } from "../../app/shell-context";
import { clientIdOf } from "./drive-logic";

type State =
  | { readonly kind: "idle" }
  | { readonly kind: "working"; readonly done: number; readonly total: number }
  | { readonly kind: "done"; readonly n: number }
  | { readonly kind: "error"; readonly code: "denied" | "network" | "script" };

const CLIENT_ID = clientIdOf({ VITE_PUBLIC_GOOGLE_CLIENT_ID: import.meta.env.VITE_PUBLIC_DRIVE_CLIENT_ID }); // vite.config chỉ đưa vào mã OAuth client hợp lệ (không bao giờ là API key)
const codeOf = (e: unknown): "denied" | "network" | "script" => {
  const m = e instanceof Error ? e.message : "";
  return m === "denied" || m === "script" ? m : "network";
};

/** Dòng trạng thái của thẻ. */
function StatusLine(props: { readonly s: State }): ReactNode {
  const t = useT();
  const s = props.s;
  if (s.kind === "working") {
    return (
      <div className="db-progress">
        <progress max={Math.max(1, s.total)} value={s.done} aria-label={t("drive.title")} />
        <p role="status" aria-live="polite">{t("drive.working", { done: s.done, total: s.total })}</p>
      </div>
    );
  }
  if (s.kind === "done") return <p role="status" aria-live="polite" data-testid="drive-status">{s.n > 0 ? t("drive.done", { n: s.n }) : t("drive.none")}</p>;
  if (s.kind === "error") return <p role="alert" className="db-error" data-testid="drive-status">{t(`drive.error.${s.code}`)}</p>;
  return <p className="cp-muted">{t("drive.hint")}</p>;
}

/** Thẻ sao lưu ảnh câu hỏi lên Drive của giáo viên. */
export function DriveBackupCard(props: { readonly busy: boolean }): ReactNode {
  const t = useT();
  const [s, setS] = useState<State>({ kind: "idle" });
  if (!CLIENT_ID) return null;
  const id = CLIENT_ID;
  const run = (): void => {
    setS({ kind: "working", done: 0, total: 0 });
    void import("./drive-client")
      .then((m) => m.backupImages(id, (p) => { setS({ kind: "working", done: p.done, total: p.total }); }))
      .then((n) => { setS({ kind: "done", n }); }, (e: unknown) => { setS({ kind: "error", code: codeOf(e) }); });
  };
  return (
    <section className="cp-card cp-stack" aria-labelledby="db-h" data-testid="drive-backup">
      <h2 id="db-h">{t("drive.title")}</h2>
      <StatusLine s={s} />
      <button type="button" className="cp-button" data-testid="drive-backup-run" disabled={props.busy || s.kind === "working"} onClick={run}>
        <span aria-hidden="true">☁️</span> {t("drive.run")}
      </button>
      {props.busy && <p className="cp-muted">{t("drive.busy")}</p>}
    </section>
  );
}
