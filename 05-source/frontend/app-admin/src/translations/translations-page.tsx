/**
 * @file 05-source/frontend/app-admin/src/translations/translations-page.tsx
 * @purpose Trang bản dịch: tiến độ, lọc (thiếu / tất cả / lỗi thời), tìm kiếm, bảng tiếng Việt (chỉ đọc) + ô tiếng Anh lưu khi rời ô; xuất Excel; nhập Excel (xem trước → áp)
 * @exports TranslationsPage
 * @reuses api-client (getMessages, setMessageEn, exportMessages, toUserMessageKey), translations/message-row, translations/import-panel
 * @standards ADR-0013 §2–4, rule 7, MOB (bảng cuộn ngang, ô ≥ 48 px)
 * @change openspec/changes/add-translation-manager
 */
import { exportMessages, getMessages, toUserMessageKey } from "@classplay/api-client";
import { useCallback, useEffect, useState } from "react";
import { t } from "../i18n/t";
import { ImportPanel } from "./import-panel";
import { MessageRow, type Message } from "./message-row";

type Filter = "missing" | "all" | "obsolete";
const FILTERS: readonly Filter[] = ["missing", "all", "obsolete"];

/** Tải tệp Blob về máy. */
function download(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); }, 0);
}

/** Trang bản dịch. */
export function TranslationsPage() {
  const [filter, setFilter] = useState<Filter>("missing");
  const [q, setQ] = useState("");
  const [data, setData] = useState<{ readonly messages: readonly Message[]; readonly total: number; readonly missing: number } | null>(null);
  const [error, setError] = useState("");
  const load = useCallback((): void => {
    void getMessages({ query: { filter, q } }).then((r) => { if (r.ok) setData(r.value); else setError(t(toUserMessageKey(r.error))); });
  }, [filter, q]);
  useEffect(load, [load]);
  const exportScope = (scope: "missing" | "all"): void => { void exportMessages({ query: { scope } }).then((r) => { if (r.ok) download(r.value.blob, r.value.filename); else setError(t(toUserMessageKey(r.error))); }); };
  const done = data ? data.total - data.missing : 0;
  return (
    <div className="ad-groups ad-wide">
      <section className="cp-card ad-group">
        <p className="ad-progress">{t("admin.i18n.progress", { done, total: data?.total ?? 0 })}</p>
        <progress max={data?.total ?? 1} value={done} />
        <div className="ad-inline">
          {FILTERS.map((f) => <button key={f} type="button" className="cp-button" aria-pressed={filter === f} onClick={() => { setFilter(f); }}>{t("admin.i18n.filter." + f)}</button>)}
          <label>{t("admin.i18n.search")}<input type="search" value={q} onChange={(e) => { setQ(e.currentTarget.value); }} /></label>
        </div>
        <div className="ad-inline">
          <button type="button" className="cp-button ad-ghost" onClick={() => { exportScope("missing"); }}>{t("admin.i18n.exportMissing")}</button>
          <button type="button" className="cp-button ad-ghost" onClick={() => { exportScope("all"); }}>{t("admin.i18n.exportAll")}</button>
        </div>
        <p className="ad-error" role="alert">{error}</p>
      </section>
      <ImportPanel onApplied={load} />
      <section className="cp-card ad-group ad-scroll">
        <table className="ad-table ad-messages">
          <thead><tr><th>{t("admin.i18n.key")}</th><th>{t("admin.i18n.vi")}</th><th>{t("admin.i18n.en")}</th></tr></thead>
          <tbody>{data?.messages.map((m) => <MessageRow key={m.key} message={m} />)}</tbody>
        </table>
      </section>
    </div>
  );
}
