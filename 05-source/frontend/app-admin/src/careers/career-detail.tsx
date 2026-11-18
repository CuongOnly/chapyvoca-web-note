/**
 * @file 05-source/frontend/app-admin/src/careers/career-detail.tsx
 * @purpose Xem chi tiết một nghề cho quản trị: đầu trang (biểu tượng, tên Việt + Trung, cấp, màu, nguồn Bản gốc/Đã sửa) + nút Tải Excel / Khôi phục bản gốc; mỗi bài một khối mở/đóng (tóm tắt số từ/câu/thoại) với tình huống và 3 bảng Từ vựng · Mẫu câu (tìm + 50 câu/trang) · Hội thoại A/B
 * @exports CareerDetail
 * @reuses api-client (getAdminCareer, exportCareer, adminResetCareer, toUserMessageKey), file-io (download), i18n/t
 * @standards UX (đọc rõ, không tải cả nghìn dòng một lúc), WCAG (details/summary, bảng có tiêu đề cột, lang="zh"), rule 7
 * @change openspec/changes/add-career-content
 */
import { adminResetCareer, exportCareer, getAdminCareer, toUserMessageKey } from "@classplay/api-client";
import type { CareerLesson, CareerSummary } from "@classplay/schemas";
import { useEffect, useState, type ReactNode } from "react";
import { download } from "../file-io";
import { t } from "../i18n/t";

type Loaded = { readonly meta: CareerSummary; readonly pack: { readonly lessons: readonly CareerLesson[] }; readonly edited: boolean };
type Part = "vocab" | "phrases" | "dialogue";
const PARTS: readonly Part[] = ["vocab", "phrases", "dialogue"];
const PAGE = 50;

/** Bảng từ vựng. */
function VocabTable({ l }: { readonly l: CareerLesson }): ReactNode {
  return (
    <div className="ad-scroll"><table className="ad-table ad-careers-table">
      <thead><tr><th>#</th><th>{t("admin.careers.col.zh")}</th><th>{t("admin.careers.col.pinyin")}</th><th>{t("admin.careers.col.meaning")}</th><th>{t("admin.careers.col.type")}</th></tr></thead>
      <tbody>{l.vocab.map(([zh, py, mean, type], i) => <tr key={zh}><td>{i + 1}</td><td lang="zh" className="ad-zh">{zh}</td><td>{py}</td><td>{mean}</td><td>{type}</td></tr>)}</tbody>
    </table></div>
  );
}

/** Bảng mẫu câu: tìm theo chữ Hán / pinyin / nghĩa, hiện 50 câu một lần. */
function PhraseTable({ l }: { readonly l: CareerLesson }): ReactNode {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);
  const q = query.trim().toLowerCase();
  const rows = q ? l.phrases.filter(([zh, py, mean]) => zh.includes(query.trim()) || py.toLowerCase().includes(q) || mean.toLowerCase().includes(q)) : l.phrases;
  return (
    <div className="ad-stack">
      <label className="ad-field">{t("admin.careers.searchPhrases")}<input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }} /></label>
      <p className="ad-muted" role="status">{t("admin.careers.showing", { n: Math.min(shown, rows.length).toLocaleString("vi-VN"), total: rows.length.toLocaleString("vi-VN") })}</p>
      <div className="ad-scroll"><table className="ad-table ad-careers-table">
        <thead><tr><th>#</th><th>{t("admin.careers.col.zh")}</th><th>{t("admin.careers.col.pinyin")}</th><th>{t("admin.careers.col.meaning")}</th></tr></thead>
        <tbody>{rows.slice(0, shown).map(([zh, py, mean], i) => <tr key={zh}><td>{i + 1}</td><td lang="zh" className="ad-zh">{zh}</td><td>{py}</td><td>{mean}</td></tr>)}</tbody>
      </table></div>
      {rows.length > shown && <button type="button" className="cp-button" onClick={() => { setShown(shown + PAGE); }}>{t("admin.careers.more", { n: Math.min(PAGE, rows.length - shown) })}</button>}
    </div>
  );
}

/** Hội thoại A/B. */
function DialogueList({ l }: { readonly l: CareerLesson }): ReactNode {
  if (l.dialogue.length === 0) return <p className="ad-muted">{t("admin.careers.noDialogue")}</p>;
  return (
    <ol className="ad-dialogue">{l.dialogue.map((d, i) => (
      <li key={`${String(i)}-${d.zh}`} className={`ad-dialogue__line ad-dialogue__line--${d.speaker}`}>
        <b className="ad-dialogue__who">{d.speaker}</b><span lang="zh" className="ad-zh">{d.zh}</span><span className="ad-muted">{d.pinyin}</span><span>{d.meaning}</span>
      </li>
    ))}</ol>
  );
}

/** Một bài (khối mở/đóng). */
function LessonBlock({ meta, l, n }: { readonly meta: CareerSummary["lessons"][number]; readonly l: CareerLesson; readonly n: number }): ReactNode {
  const [part, setPart] = useState<Part>("vocab");
  return (
    <details className="ad-card ad-lesson" data-testid={`career-lesson-${meta.id}`}>
      <summary className="ad-lesson__head">
        <span className="ad-lesson__n">{n}</span>
        <span className="ad-lesson__title"><b>{meta.title}</b> <span lang="zh" className="ad-muted">{meta.titleZh}</span></span>
        <span className="ad-lesson__counts">{t("admin.careers.lessonCounts", { v: l.vocab.length, p: l.phrases.length, d: l.dialogue.length })}</span>
      </summary>
      <div className="ad-stack ad-lesson__body">
        {meta.summary && <p className="ad-muted">{meta.summary}</p>}
        {l.scenario && <p className="ad-scenario">💼 {l.scenario}</p>}
        <div className="ad-inline" role="radiogroup" aria-label={meta.title}>
          {PARTS.map((x) => <button key={x} type="button" role="radio" aria-checked={part === x} className="cp-button ad-small" onClick={() => { setPart(x); }}>{t(`admin.careers.part.${x}`)}</button>)}
        </div>
        {part === "vocab" ? <VocabTable l={l} /> : part === "phrases" ? <PhraseTable l={l} /> : <DialogueList l={l} />}
      </div>
    </details>
  );
}

/** Nút của nghề: tải Excel, khôi phục bản gốc. */
function Actions({ c, onChanged }: { readonly c: Loaded; readonly onChanged: () => void }): ReactNode {
  const [note, setNote] = useState("");
  const get = (): void => { void exportCareer(c.meta.id).then((r) => { if (r.ok) download(r.value.blob, r.value.filename); else setNote(t(toUserMessageKey(r.error))); }); };
  const reset = (): void => {
    if (!confirm(t("admin.careers.resetConfirm", { name: c.meta.title }))) return;
    void adminResetCareer({ body: { id: c.meta.id } }).then((r) => { if (r.ok) onChanged(); else setNote(t(toUserMessageKey(r.error))); });
  };
  return (
    <div className="ad-inline">
      <button type="button" className="cp-button cp-button--primary" onClick={get} data-testid="career-export">⬇ {t("admin.careers.export")}</button>
      {c.edited && <button type="button" className="cp-button ad-ghost" onClick={reset} data-testid="career-reset">↺ {t("admin.careers.reset")}</button>}
      {note && <span className="ad-error" role="alert">{note}</span>}
    </div>
  );
}

/** Chi tiết một nghề (nạp khi chọn). */
export function CareerDetail({ id, version, onChanged }: { readonly id: string; readonly version: number; readonly onChanged: () => void }): ReactNode {
  const [c, setC] = useState<Loaded | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    void getAdminCareer({ params: { id } }).then((r) => { if (!live) return; if (r.ok) { setC(r.value); setError(""); } else setError(t(toUserMessageKey(r.error))); });
    return () => { live = false; };
  }, [id, version]);
  if (error) return <p className="ad-error" role="alert">{error}</p>;
  if (c?.meta.id !== id) return <p className="ad-muted" role="status">{t("admin.careers.loading")}</p>;
  return (
    <section className="ad-stack" aria-labelledby="ad-career-h" data-testid="career-detail">
      <header className={`ad-career-head ad-career-head--${c.meta.color}`}>
        <span className="ad-career-head__icon" aria-hidden="true">{c.meta.icon}</span>
        <div><h2 id="ad-career-h">{c.meta.title} <span lang="zh" className="ad-muted">{c.meta.titleZh}</span></h2><p className="ad-muted">HSK {c.meta.level} · {c.meta.summary}</p></div>
        <span className={`ad-state${c.edited ? " ad-state--edited" : ""}`}>{t(c.edited ? "admin.careers.edited" : "admin.careers.original")}</span>
      </header>
      <Actions c={c} onChanged={onChanged} />
      {c.meta.lessons.map((m, i) => { const l = c.pack.lessons.find((x) => x.id === m.id); return l ? <LessonBlock key={m.id} meta={m} l={l} n={i + 1} /> : null; })}
    </section>
  );
}
