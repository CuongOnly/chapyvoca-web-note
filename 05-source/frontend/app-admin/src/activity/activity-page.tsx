/**
 * @file 05-source/frontend/app-admin/src/activity/activity-page.tsx
 * @purpose Thẻ "Người dùng & phiên": ô số liệu (đang trực tuyến, tài khoản, học viên, đăng ký mới hôm nay / 7 ngày, phiên hôm nay) + chọn xem người đã đăng ký hoặc lịch sử đăng nhập/đăng xuất; tự làm mới 30 s khi tab đang hiển thị
 * @exports ActivityPage
 * @reuses api-client (getAdminActivityStats, getAdminUsers, getAdminSessions, toUserMessageKey), activity/{users-table,sessions-table}, i18n/t
 * @standards SEC-01 (email đã che từ server), SEC-04 (server quyết định quyền), rule 7, MOB (bảng cuộn ngang), UX-05
 * @change openspec/changes/add-admin-activity
 */
import { getAdminActivityStats, getAdminSessions, getAdminUsers, toUserMessageKey } from "@classplay/api-client";
import { useEffect, useState } from "react";
import { t } from "../i18n/t";
import { SessionsTable, type SessionRow } from "./sessions-table";
import { UsersTable, type UserRow } from "./users-table";

const REFRESH_MS = 30_000;
type View = "users" | "sessions";
const VIEWS: readonly View[] = ["users", "sessions"];
interface Stats { readonly online: number; readonly users: number; readonly learners: number; readonly newToday: number; readonly new7d: number; readonly sessionsToday: number }
interface Data { readonly stats: Stats; readonly users: readonly UserRow[]; readonly sessions: readonly SessionRow[] }
/** Ô số liệu: khoá nhãn + cách đọc giá trị. */
const TILES: readonly (readonly [string, (s: Stats) => number])[] = [
  ["online", (s) => s.online], ["users", (s) => s.users], ["learners", (s) => s.learners],
  ["newToday", (s) => s.newToday], ["new7d", (s) => s.new7d], ["sessionsToday", (s) => s.sessionsToday],
];

/** Nạp cả ba nguồn; trả dữ liệu hoặc khoá lỗi. */
async function load(): Promise<Data | string> {
  const [s, u, x] = await Promise.all([getAdminActivityStats(), getAdminUsers(), getAdminSessions()]);
  if (!s.ok) return toUserMessageKey(s.error);
  if (!u.ok) return toUserMessageKey(u.error);
  if (!x.ok) return toUserMessageKey(x.error);
  return { stats: s.value, users: u.value.users, sessions: x.value.sessions };
}

/** Nạp + làm mới định kỳ khi tab hiển thị (dừng khi rời thẻ). */
function useActivity(): { readonly data: Data | null; readonly error: string } {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    const tick = (): void => {
      if (document.visibilityState !== "visible") return;
      void load().then((r) => {
        if (!live) return;
        if (typeof r === "string") { setError(t(r)); return; }
        setData(r);
        setError("");
      });
    };
    tick();
    const id = setInterval(tick, REFRESH_MS);
    return () => { live = false; clearInterval(id); };
  }, []);
  return { data, error };
}

/** Trang người dùng & phiên. */
export function ActivityPage() {
  const { data, error } = useActivity();
  const [view, setView] = useState<View>("users");
  if (!data) return <p role="status">{error || t("admin.loading")}</p>;
  return (
    <div className="ad-stack">
      <ul className="ad-tiles" aria-label={t("admin.activity.summary")}>
        {TILES.map(([k, get]) => <li key={k} className={"cp-card ad-tile" + (k === "online" ? " ad-tile--live" : "")}><strong>{get(data.stats)}</strong><span>{t("admin.activity.stat." + k)}</span></li>)}
      </ul>
      {error ? <p className="ad-error" role="alert">{error}</p> : null}
      <div className="ad-inline" role="group" aria-label={t("admin.activity.view")}>
        {VIEWS.map((v) => <button key={v} type="button" className="cp-button" aria-pressed={view === v} onClick={() => { setView(v); }}>{t("admin.activity.view." + v)}</button>)}
      </div>
      {view === "users" ? <UsersTable rows={data.users} /> : <SessionsTable rows={data.sessions} />}
    </div>
  );
}
