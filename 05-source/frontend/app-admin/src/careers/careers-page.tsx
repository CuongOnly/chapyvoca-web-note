/**
 * @file 05-source/frontend/app-admin/src/careers/careers-page.tsx
 * @purpose Trang "Nghề nghiệp" của quản trị (add-career-content — "hiển thị đẹp rõ ràng trong admin vì sau này phần này sẽ được update thường xuyên"): hướng dẫn cập nhật 4 bước + tải tệp mẫu nghề mới, khung Nhập Excel, lưới thẻ các nghề (biểu tượng, tên, cấp, Bản gốc/Đã sửa + lúc sửa, số bài/từ/mẫu câu/thoại) — chọn thẻ để xem chi tiết bên dưới
 * @exports CareersPage
 * @reuses api-client (getAdminCareers, exportCareer, toUserMessageKey), careers/{career-detail,career-import}, file-io (download), i18n/t
 * @standards UX (đọc rõ, một thao tác mỗi bước), WCAG (aria-pressed, role=status), MOB (lưới tự xuống cột)
 * @change openspec/changes/add-career-content
 */
import { exportCareer, getAdminCareers, toUserMessageKey } from "@classplay/api-client";
import { useEffect, useState, type ReactNode } from "react";
import { download } from "../file-io";
import { t } from "../i18n/t";
import { CareerDetail } from "./career-detail";
import { CareerImport } from "./career-import";

type Summary = Extract<Awaited<ReturnType<typeof getAdminCareers>>, { ok: true }>["value"]["careers"][number];

/** Hướng dẫn cập nhật + tệp mẫu. */
function Guide(): ReactNode {
  const [note, setNote] = useState("");
  const sample = (): void => { void exportCareer(null).then((r) => { if (r.ok) download(r.value.blob, r.value.filename); else setNote(t(toUserMessageKey(r.error))); }); };
  return (
    <div className="ad-guide ad-stack">
      <p className="ad-guide__lead">{t("admin.careers.guideLead")}</p>
      <ol className="ad-steps">{[1, 2, 3, 4].map((n) => <li key={n}>{t(`admin.careers.step${String(n)}`)}</li>)}</ol>
      <p className="ad-tip">{t("admin.careers.tip")}</p>
      <div className="ad-inline"><button type="button" className="cp-button" onClick={sample} data-testid="career-sample">⬇ {t("admin.careers.sample")}</button>{note && <span className="ad-error" role="alert">{note}</span>}</div>
    </div>
  );
}

/** Số có dấu phân cách hàng nghìn (12.518). */
const num = (n: number): string => n.toLocaleString("vi-VN");

/** Ngày giờ sửa dễ đọc. */
const when = (iso: string | null): string => (iso ? new Date(iso).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : "");

/** Một thẻ nghề. */
function CareerCard({ c, active, onPick }: { readonly c: Summary; readonly active: boolean; readonly onPick: () => void }): ReactNode {
  return (
    <li>
      <button type="button" className={`ad-career ad-career--${c.meta.color}`} aria-pressed={active} onClick={onPick} data-testid={`career-card-${c.meta.id}`}>
        <span className="ad-career__icon" aria-hidden="true">{c.meta.icon}</span>
        <span className="ad-career__name"><b>{c.meta.title}</b><span lang="zh">{c.meta.titleZh}</span></span>
        <span className="ad-career__meta">HSK {c.meta.level} · {t("admin.careers.cardCounts", { l: c.counts.lessons, v: num(c.counts.vocab), p: num(c.counts.phrases) })}</span>
        <span className={`ad-state${c.edited ? " ad-state--edited" : ""}`}>{c.edited ? t("admin.careers.editedAt", { when: when(c.updatedAt) }) : t("admin.careers.original")}</span>
      </button>
    </li>
  );
}

/** Trang Nghề nghiệp. */
export function CareersPage(): ReactNode {
  const [list, setList] = useState<readonly Summary[] | null>(null);
  const [error, setError] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    void getAdminCareers().then((r) => { if (r.ok) { setList(r.value.careers); setError(""); } else setError(t(toUserMessageKey(r.error))); });
  }, [version]);
  const changed = (id?: string): void => { if (id) setPicked(id); setVersion((v) => v + 1); };
  const total = list?.reduce((n, c) => n + c.counts.phrases, 0) ?? 0;
  return (
    <section className="ad-stack" aria-labelledby="ad-careers-h">
      <h1 id="ad-careers-h">{t("admin.tab.careers")}</h1>
      <p className="ad-muted">{t("admin.careers.hint")}</p>
      <Guide />
      <CareerImport onApplied={changed} />
      {error && <p className="ad-error" role="alert">{error}</p>}
      {list && <p className="ad-muted" role="status">{t("admin.careers.summary", { n: list.length, p: num(total) })}</p>}
      <ul className="ad-careers" data-testid="careers-list">{list?.map((c) => <CareerCard key={c.meta.id} c={c} active={picked === c.meta.id} onPick={() => { setPicked(picked === c.meta.id ? null : c.meta.id); }} />)}</ul>
      {picked && <CareerDetail id={picked} version={version} onChanged={() => { changed(); }} />}
    </section>
  );
}
