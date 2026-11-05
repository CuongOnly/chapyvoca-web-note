/**
 * @file 05-source/frontend/app-classroom/src/features/class-roster/view.tsx
 * @purpose Thẻ "Lớp học" trong bảng thiết lập: chọn lớp, sĩ số, tạo lớp mới, xuất/nhập file, xoá; báo roster (StudentPublic) cho game
 * @exports ClassRosterCard
 * @reuses ./use-classes, ./form, ./model (toRoster), shell-context
 * @standards UX-01..03, MOB-01..05, SEC-03 (game chỉ nhận StudentPublic), SEC-24, rule 7
 * @change openspec/changes/roster-editor
 */
import type { Repos } from "@classplay/storage";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { ClassRecord } from "@classplay/schemas";
import { useT } from "../../app/shell-context";
import { NewClassForm } from "./form";
import { toRoster, type RosterView } from "./model";
import { useClasses, type ClassesApi } from "./use-classes";

const MAX_FILE_STEM = 40;
/** Tên file an toàn trên mọi hệ điều hành: bỏ ký tự cấm, giới hạn độ dài. */
const fileNameOf = (name: string): string => `${name.replace(/[\\/:*?"<>|]/gu, "_").slice(0, MAX_FILE_STEM) || "lop"}.chapyvoca.json`;

/** Tải chuỗi JSON xuống thành file. */
function download(fileName: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); }, 0);
}

/** Nút xuất / nhập / xoá cho lớp đang chọn. */
function ClassActions(props: { readonly api: ClassesApi; readonly onMessage: (m: string | null) => void }): ReactNode {
  const t = useT();
  const { api, onMessage } = props;
  const file = useRef<HTMLInputElement>(null);
  const onFile = async (f: File | undefined): Promise<void> => {
    if (!f) return;
    const text = await api.readFile(f);
    if (text === null) { onMessage(t("roster.error.fileTooBig")); return; }
    let r = await api.importText(text, false);
    if (r === "conflict" && window.confirm(t("roster.confirmOverwrite"))) r = await api.importText(text, true);
    onMessage(r === "ok" || r === "conflict" ? null : t("roster.error.file"));
  };
  const active = api.active;
  return (
    <div className="cp-toolbar">
      <button type="button" className="cp-button" disabled={!active} data-testid="roster-export"
        onClick={() => { void api.exportActive().then((text) => { if (text && active) download(fileNameOf(active.name), text); }); }}>{t("roster.export")}</button>
      <button type="button" className="cp-button" data-testid="roster-import" onClick={() => { file.current?.click(); }}>{t("roster.import")}</button>
      <input ref={file} type="file" accept=".json,application/json" hidden
        onChange={(e) => { void onFile(e.target.files?.[0]); if (file.current) file.current.value = ""; }} />
      <button type="button" className="cp-button cp-button--quiet" disabled={!active} data-testid="roster-delete"
        onClick={() => { if (active && window.confirm(t("roster.confirmDelete", { name: active.name }))) void api.remove(active.id); }}>{t("roster.delete")}</button>
    </div>
  );
}

/** Chọn lớp + sĩ số. */
function ClassPicker(props: { readonly api: ClassesApi }): ReactNode {
  const t = useT();
  const { list, active } = props.api;
  if (!list || list.length === 0) return <p className="cp-muted" data-testid="roster-empty">{t("roster.none")}</p>;
  return (
    <>
      <label className="cp-field"><span>{t("roster.pick")}</span>
        <select className="cp-select" data-testid="roster-select" value={active?.id ?? ""} onChange={(e) => { void props.api.select(e.target.value); }}>
          {list.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      {active && <p className="cr-roster__count" data-testid="roster-count">{t("roster.studentCount", { n: active.students.length })}{active.teams.length > 0 ? ` · ${t("roster.teamCount", { n: active.teams.length })}` : ""}</p>}
    </>
  );
}

/** Chỉ báo roster khi LỚP thật sự đổi (id hoặc updatedAt): refresh cùng lớp không làm game gắn lại (rule 4, UX-01). */
function useRosterReport(active: ClassRecord | null, onRoster: (r: RosterView) => void): void {
  const latest = useRef(active);
  latest.current = active;
  const key = active ? `${active.id}@${String(active.updatedAt)}` : null;
  const reported = useRef<string | null>(null);
  useEffect(() => {
    if (key === reported.current) return;
    reported.current = key;
    onRoster(toRoster(latest.current));
  }, [key, onRoster]);
}

/** Thẻ lớp học; gọi `onRoster` mỗi khi lớp đang chọn đổi. */
export function ClassRosterCard(props: { readonly repos: Repos; readonly onRoster: (r: RosterView) => void }): ReactNode {
  const t = useT();
  const api = useClasses(props.repos);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  useRosterReport(api.active, props.onRoster);
  return (
    <section className="cp-card cp-stack cr-roster" aria-labelledby="cr-roster-h">
      <div className="cp-toolbar">
        <h2 id="cr-roster-h" className="cr-roster__title">{t("roster.title")}</h2>
        <span className="cp-spacer" />
        {!creating && <button type="button" className="cp-button cp-button--accent" data-testid="roster-new" onClick={() => { setCreating(true); }}>{t("roster.new")}</button>}
      </div>
      {creating
        ? <NewClassForm onCancel={() => { setCreating(false); }} onSave={async (c) => { const ok = await api.save(c); if (ok) setCreating(false); return ok; }} />
        : <><ClassPicker api={api} /><ClassActions api={api} onMessage={setMessage} /></>}
      {message && <p className="cr-error" role="alert">{message}</p>}
    </section>
  );
}
