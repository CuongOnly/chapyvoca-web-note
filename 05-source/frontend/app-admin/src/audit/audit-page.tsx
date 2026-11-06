/**
 * @file 05-source/frontend/app-admin/src/audit/audit-page.tsx
 * @purpose Nhật ký quản trị: 200 thao tác gần nhất (lúc, ai, thao tác, đối tượng) — bảng cuộn ngang trên điện thoại
 * @exports AuditPage
 * @reuses api-client (getAdminAudit, toUserMessageKey), i18n/t
 * @standards ADR-0013, rule 7, MOB (không tràn trang)
 * @change openspec/changes/add-admin-console
 */
import { getAdminAudit, toUserMessageKey } from "@classplay/api-client";
import { useEffect, useState } from "react";
import { t } from "../i18n/t";

/** Một dòng nhật ký. */
interface Entry { readonly id: string; readonly actor: string; readonly action: string; readonly target: string; readonly at: string }

/** Trang nhật ký. */
export function AuditPage() {
  const [rows, setRows] = useState<readonly Entry[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => { void getAdminAudit().then((r) => { if (r.ok) setRows(r.value.entries); else setError(t(toUserMessageKey(r.error))); }); }, []);
  if (!rows) return <p role="status">{error || t("admin.loading")}</p>;
  if (rows.length === 0) return <p>{t("admin.audit.empty")}</p>;
  return (
    <section className="cp-card ad-group ad-scroll">
      <table className="ad-table">
        <thead><tr><th>{t("admin.audit.when")}</th><th>{t("admin.audit.who")}</th><th>{t("admin.audit.what")}</th><th>{t("admin.audit.target")}</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id}><td>{new Date(r.at).toLocaleString()}</td><td>{r.actor}</td><td>{r.action}</td><td>{r.target}</td></tr>)}</tbody>
      </table>
    </section>
  );
}
