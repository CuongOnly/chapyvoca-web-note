/**
 * @file 05-source/frontend/app-admin/src/activity/sessions-table.tsx
 * @purpose Lịch sử đăng nhập/đăng xuất: ai, vai trò, cách đăng nhập, lúc vào, lúc ra, thời lượng, trạng thái (đang trực tuyến / không hoạt động / đã đăng xuất — có chữ); lọc theo trạng thái
 * @exports SessionsTable, SessionRow
 * @reuses activity/format, i18n/t
 * @standards SEC-01 (không IP/email/token), rule 7, rule 8, MOB (cuộn ngang)
 * @change openspec/changes/add-admin-activity
 */
import { useState } from "react";
import { t } from "../i18n/t";
import { duration, when } from "./format";

/** Một phiên. */
export interface SessionRow {
  readonly id: number; readonly name: string; readonly role: string; readonly method: string; readonly startedAt: string;
  readonly endedAt: string | null; readonly lastSeenAt: string; readonly seconds: number; readonly state: "online" | "idle" | "signout";
}
type Filter = "all" | SessionRow["state"];
const FILTERS: readonly Filter[] = ["all", "online", "idle", "signout"];

/** Bảng phiên. */
export function SessionsTable({ rows }: { readonly rows: readonly SessionRow[] }) {
  const [f, setF] = useState<Filter>("all");
  const shown = f === "all" ? rows : rows.filter((r) => r.state === f);
  return (
    <section className="cp-card ad-group">
      <div className="ad-inline" role="group" aria-label={t("admin.activity.filter")}>
        {FILTERS.map((x) => <button key={x} type="button" className="cp-button" aria-pressed={f === x} onClick={() => { setF(x); }}>{t("admin.activity.state." + x)}</button>)}
      </div>
      <p className="ad-muted">{t("admin.activity.count", { n: shown.length })}</p>
      <div className="ad-scroll">
        <table className="ad-table ad-table--wide">
          <thead><tr><th>{t("admin.activity.col.name")}</th><th>{t("admin.activity.col.role")}</th><th>{t("admin.activity.col.method")}</th><th>{t("admin.activity.col.in")}</th><th>{t("admin.activity.col.out")}</th><th>{t("admin.activity.col.duration")}</th><th>{t("admin.activity.col.state")}</th></tr></thead>
          <tbody>{shown.map((s) => (
            <tr key={s.id}>
              <td>{s.name}</td><td>{t("admin.activity.role." + s.role)}</td><td>{t("admin.activity.method_" + s.method)}</td>
              <td>{when(s.startedAt)}</td><td>{s.endedAt ? when(s.endedAt) : "—"}</td><td>{duration(s.seconds)}</td>
              <td><span className={"ad-state ad-state--" + s.state}>{t("admin.activity.state." + s.state)}</span></td>
            </tr>))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
