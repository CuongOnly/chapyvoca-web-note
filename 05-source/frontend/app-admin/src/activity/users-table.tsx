/**
 * @file 05-source/frontend/app-admin/src/activity/users-table.tsx
 * @purpose Bảng người đã đăng ký: tên, email đã che, vai trò, trình độ + đối tượng, Google, ngày đăng ký, hoạt động gần nhất, số phiên, chấm trực tuyến (có chữ, không chỉ màu); lọc theo tên/email
 * @exports UsersTable, UserRow
 * @reuses activity/format, i18n/t
 * @standards SEC-01 (chỉ email đã che), rule 7, rule 8 (không chỉ dùng màu), MOB (cuộn ngang)
 * @change openspec/changes/add-admin-activity
 */
import { useState } from "react";
import { t } from "../i18n/t";
import { FreeAccessCell } from "./free-access";
import { when } from "./format";

/** Một người dùng. */
export interface UserRow {
  readonly key: string; readonly free: boolean; readonly accessLastDay: string | null;
  readonly name: string; readonly maskedEmail: string; readonly role: string; readonly hskLevel: string | null; readonly persona: string | null;
  readonly createdAt: string; readonly google: boolean; readonly lastSeenAt: string | null; readonly sessions: number; readonly online: boolean;
}

/** Trình độ + đối tượng của học viên. */
function level(u: UserRow): string {
  const hsk = u.hskLevel === null ? "" : u.hskLevel === "0" ? t("admin.activity.hsk0") : "HSK " + u.hskLevel;
  const who = u.persona ? t("admin.activity.persona_" + u.persona) : "";
  return [hsk, who].filter(Boolean).join(" · ") || "—";
}

/** Một dòng người dùng. */
function Row({ u }: { readonly u: UserRow }) {
  return (
    <tr>
      <td><span className={"ad-dot" + (u.online ? " ad-dot--on" : "")} aria-hidden="true" />{u.name}{u.online ? <small className="ad-live"> {t("admin.activity.state.online")}</small> : null}</td>
      <td>{u.maskedEmail}{u.google ? <small className="ad-muted"> · Google</small> : null}</td>
      <td>{t("admin.activity.role." + u.role)}</td><td>{level(u)}</td>
      <td>{when(u.createdAt)}</td><td>{u.lastSeenAt ? when(u.lastSeenAt) : "—"}</td><td>{u.sessions}</td>
      <FreeAccessCell userKey={u.key} role={u.role} free={u.free} accessLastDay={u.accessLastDay} />
    </tr>
  );
}

/** Bảng người dùng. */
export function UsersTable({ rows }: { readonly rows: readonly UserRow[] }) {
  const [q, setQ] = useState("");
  const k = q.trim().toLocaleLowerCase();
  const shown = k ? rows.filter((r) => r.name.toLocaleLowerCase().includes(k) || r.maskedEmail.toLocaleLowerCase().includes(k)) : rows;
  return (
    <section className="cp-card ad-group">
      <label className="ad-field">{t("admin.activity.search")}<input type="search" value={q} onChange={(e) => { setQ(e.target.value); }} /></label>
      <p className="ad-muted">{t("admin.activity.count", { n: shown.length })}</p>
      <div className="ad-scroll">
        <table className="ad-table ad-table--wide">
          <thead><tr><th>{t("admin.activity.col.name")}</th><th>{t("admin.activity.col.email")}</th><th>{t("admin.activity.col.role")}</th><th>{t("admin.activity.col.level")}</th><th>{t("admin.activity.col.joined")}</th><th>{t("admin.activity.col.lastSeen")}</th><th>{t("admin.activity.col.sessions")}</th><th>{t("admin.free.col")}</th></tr></thead>
          <tbody>{shown.map((u, i) => <Row key={u.key || String(i)} u={u} />)}</tbody>
        </table>
      </div>
    </section>
  );
}
