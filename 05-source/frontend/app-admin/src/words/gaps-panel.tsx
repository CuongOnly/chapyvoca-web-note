/**
 * @file 05-source/frontend/app-admin/src/words/gaps-panel.tsx
 * @purpose Mục "Từ còn thiếu" của trang Từ điển: danh sách dựng sẵn (pnpm content:zh-gaps) các từ/chữ trong câu mà từ điển tra từ chưa có hoặc thiếu trường — pinyin + Hán Việt điền sẵn, tần suất, câu ví dụ; lọc theo trường thiếu, tìm, phân trang; từ đã lưu tự ẩn; "Điền" → form phía trên điền sẵn để quản trị nhập nghĩa/loại từ rồi lưu
 * @exports GapsPanel
 * @reuses words/gaps-model, words/words-excel (Xuất Excel theo bộ lọc), i18n/t
 * @standards SEC (chữ thường, không innerHTML), rule 8 (thiếu = chữ, không chỉ màu), MOB (bảng cuộn ngang), UX (một thao tác: Điền)
 * @change openspec/changes/add-dictionary-gaps
 */
import type { ZhGaps, ZhWordInput } from "@classplay/schemas";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { t } from "../i18n/t";
import { draftOf, filterGaps, GAP_FILTERS, loadGaps, matchGaps, missingOf, type GapMissing } from "./gaps-model";
import { ExportWordsButton } from "./words-excel";

type Load = { readonly state: "loading" } | { readonly state: "error" } | { readonly state: "ready"; readonly data: ZhGaps };

/** Nạp danh sách một lần khi mở mục. */
function useGaps(): Load {
  const [s, setS] = useState<Load>({ state: "loading" });
  useEffect(() => {
    let live = true;
    void loadGaps(`${import.meta.env.BASE_URL}data/zh-gaps.json`).then((r) => { if (live) setS(r.ok ? { state: "ready", data: r.value } : { state: "error" }); });
    return () => { live = false; };
  }, []);
  return s;
}

/** Thanh lọc + tìm. */
function Filters({ missing, query, onMissing, onQuery }: { readonly missing: GapMissing; readonly query: string; readonly onMissing: (m: GapMissing) => void; readonly onQuery: (q: string) => void }): ReactNode {
  return (
    <>
      <div className="ad-inline" role="radiogroup" aria-label={t("admin.gaps.filter")}>
        {GAP_FILTERS.map((f) => <button key={f} type="button" role="radio" aria-checked={missing === f} className="cp-button" onClick={() => { onMissing(f); }}>{t(`admin.gaps.missing_${f}`)}</button>)}
      </div>
      <label className="ad-field">{t("admin.words.search")}<input type="search" value={query} onChange={(e) => { onQuery(e.target.value); }} data-testid="gaps-search" /></label>
    </>
  );
}

/** Danh sách từ còn thiếu. */
export function GapsPanel({ saved, onPick }: { readonly saved: ReadonlySet<string>; readonly onPick: (d: ZhWordInput) => void }): ReactNode {
  const load = useGaps();
  const [missing, setMissing] = useState<GapMissing>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const view = useMemo(() => (load.state === "ready" ? filterGaps(load.data.rows, saved, { missing, query, page }) : null), [load, saved, missing, query, page]);
  if (load.state !== "ready" || !view) return <p className="ad-muted" role="status">{t(load.state === "error" ? "admin.gaps.error" : "admin.gaps.loading")}</p>;
  const ex = load.data.examples;
  return (
    <section className="ad-stack" data-testid="gaps-panel">
      <p className="ad-muted">{t("admin.gaps.hint")}</p>
      <Filters missing={missing} query={query} onMissing={(m) => { setMissing(m); setPage(0); }} onQuery={(q) => { setQuery(q); setPage(0); }} />
      <div className="ad-inline"><p className="ad-muted" role="status">{t("admin.gaps.count", { n: view.total })}</p><ExportWordsButton scope="gaps" rows={matchGaps(load.data.rows, saved, { missing, query }).map(draftOf)} /></div>
      <div className="ad-scroll"><table className="ad-table ad-table--wide">
        <thead><tr><th>{t("admin.words.zh")}</th><th>{t("admin.words.pinyin")}</th><th>{t("admin.words.hanViet")}</th><th>{t("admin.gaps.lacks")}</th><th>{t("admin.gaps.freq")}</th><th>{t("admin.gaps.example")}</th><th /></tr></thead>
        <tbody>
          {view.rows.map((r) => (
            <tr key={r[0]}>
              <td lang="zh">{r[0]}</td><td>{r[1]}</td><td>{r[2]}</td>
              <td>{missingOf(r).map((m) => t(`admin.gaps.missing_${m}`)).join(", ")}</td>
              <td>{r[5]}</td>
              <td className="ad-gap-ex"><span lang="zh">{ex.at(r[6])?.[0] ?? ""}</span><span className="ad-muted">{ex.at(r[6])?.[1] ?? ""}</span></td>
              <td><button type="button" className="cp-button" onClick={() => { onPick(draftOf(r)); }} data-testid="gap-fill">{t("admin.gaps.fill")}</button></td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <div className="ad-inline">
        <button type="button" className="cp-button" disabled={page <= 0} onClick={() => { setPage((p) => p - 1); }}>{t("admin.gaps.prev")}</button>
        <span className="ad-muted">{t("admin.gaps.page", { n: Math.min(page, view.pages - 1) + 1, total: view.pages })}</span>
        <button type="button" className="cp-button" disabled={page >= view.pages - 1} onClick={() => { setPage((p) => p + 1); }}>{t("admin.gaps.next")}</button>
      </div>
    </section>
  );
}
