/**
 * @file 05-source/frontend/app-admin/src/words/words-page.tsx
 * @purpose Trang "Từ điển tiếng Trung" của admin: thêm/sửa từ (chữ Hán, pinyin, nghĩa, loại từ, Hán Việt) để Góc học tập tra được khi người học rê/chạm vào từ trong câu; hai mục: "Từ đã thêm" (tìm, sửa, xoá) và "Từ còn thiếu" (add-dictionary-gaps: danh sách dựng sẵn, Điền → form điền sẵn)
 * @exports WordsPage
 * @reuses api-client (getZhWords, adminSetWord, adminDeleteWord, toUserMessageKey), schemas (ZhWordInput), form-value, i18n/t, words/gaps-panel, words/words-excel (xuất/nhập Excel)
 * @standards SEC-04 (chỉ admin ghi — server kiểm), SEC-24 (Zod ở server + client), UX (một form), ADR-0015
 * @change openspec/changes/zh-learning-plus
 */
import { adminDeleteWord, adminSetWord, getZhWords, toUserMessageKey } from "@classplay/api-client";
import type { ZhWordInput } from "@classplay/schemas";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { field } from "../form-value";
import { t } from "../i18n/t";
import { GapsPanel } from "./gaps-panel";
import { ExportWordsButton, WordsImport } from "./words-excel";

const EMPTY: ZhWordInput = { zh: "", pinyin: "", meaning: "", wordType: "", hanViet: "" };
const FIELDS = ["zh", "pinyin", "meaning", "wordType", "hanViet"] as const;
type View = "saved" | "gaps";
const VIEWS: readonly View[] = ["saved", "gaps"];

/** Form thêm/sửa một từ. */
function WordForm({ draft, onSaved }: { readonly draft: ZhWordInput; readonly onSaved: () => void }): ReactNode {
  const [error, setError] = useState("");
  const values = new Map<string, string>(Object.entries(draft));
  const submit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const body = { zh: field(d, "zh"), pinyin: field(d, "pinyin"), meaning: field(d, "meaning"), wordType: field(d, "wordType"), hanViet: field(d, "hanViet") };
    void adminSetWord({ body }).then((r) => { if (r.ok) { setError(""); onSaved(); } else setError(t(toUserMessageKey(r.error))); });
  };
  return (
    <form className="ad-card ad-form" onSubmit={submit} key={`${draft.zh}|${draft.pinyin}`} data-testid="word-form">
      <h2>{t(draft.zh ? "admin.words.edit" : "admin.words.add")}</h2>
      {FIELDS.map((f) => (
        <label key={f} className="ad-field">{t(`admin.words.${f}`)}
          <input name={f} defaultValue={values.get(f) ?? ""} required={f === "zh" || f === "pinyin" || f === "meaning"} maxLength={f === "meaning" ? 600 : 120} lang={f === "zh" ? "zh" : undefined} />
        </label>
      ))}
      {error && <p className="ad-error" role="alert">{error}</p>}
      <button type="submit" className="cp-button cp-button--primary">{t("admin.words.save")}</button>
    </form>
  );
}

/** Bảng "Từ đã thêm". */
function SavedTable({ words, onEdit, onRemove }: { readonly words: readonly ZhWordInput[]; readonly onEdit: (w: ZhWordInput) => void; readonly onRemove: (zh: string) => void }): ReactNode {
  const [query, setQuery] = useState("");
  const q = query.toLowerCase();
  const shown = words.filter((w) => !query || w.zh.includes(query) || w.pinyin.toLowerCase().includes(q) || w.meaning.toLowerCase().includes(q));
  return (
    <>
      <label className="ad-field">{t("admin.words.search")}<input type="search" value={query} onChange={(e) => { setQuery(e.target.value); }} /></label>
      <div className="ad-inline"><p className="ad-muted" role="status">{t("admin.words.count", { n: shown.length })}</p><ExportWordsButton scope="saved" rows={shown} /></div>
      <div className="ad-scroll"><table className="ad-table">
        <thead><tr><th>{t("admin.words.zh")}</th><th>{t("admin.words.pinyin")}</th><th>{t("admin.words.meaning")}</th><th>{t("admin.words.wordType")}</th><th /></tr></thead>
        <tbody>
          {shown.map((w) => (
            <tr key={w.zh}>
              <td lang="zh">{w.zh}</td><td>{w.pinyin}</td><td>{w.meaning}</td><td>{w.wordType}</td>
              <td className="ad-row-actions">
                <button type="button" className="cp-button" onClick={() => { onEdit(w); }}>{t("admin.words.editBtn")}</button>
                <button type="button" className="cp-button ad-ghost" onClick={() => { onRemove(w.zh); }}>{t("admin.words.delete")}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </>
  );
}

/** Trang từ điển. */
export function WordsPage(): ReactNode {
  const [words, setWords] = useState<readonly ZhWordInput[]>([]);
  const [draft, setDraft] = useState<ZhWordInput>(EMPTY);
  const [view, setView] = useState<View>("saved");
  const load = (): void => { void getZhWords().then((r) => { if (r.ok) setWords(r.value.words); }); };
  useEffect(load, []);
  const saved = useMemo(() => new Set(words.map((w) => w.zh)), [words]);
  const remove = (zh: string): void => { void adminDeleteWord({ body: { zh } }).then(load); };
  const edit = (w: ZhWordInput): void => { setDraft(w); scrollTo({ top: 0 }); };
  return (
    <section className="ad-stack" aria-labelledby="ad-words-h">
      <h1 id="ad-words-h">{t("admin.tab.words")}</h1>
      <p className="ad-muted">{t("admin.words.hint")}</p>
      <WordForm draft={draft} onSaved={() => { setDraft(EMPTY); load(); }} />
      <div className="ad-inline" role="radiogroup" aria-label={t("admin.tab.words")}>
        {VIEWS.map((v) => <button key={v} type="button" role="radio" aria-checked={view === v} className="cp-button" onClick={() => { setView(v); }} data-testid={`words-view-${v}`}>{t(`admin.words.view_${v}`)}</button>)}
      </div>
      <WordsImport onApplied={load} />
      {view === "saved" ? <SavedTable words={words} onEdit={edit} onRemove={remove} /> : <GapsPanel saved={saved} onPick={edit} />}
    </section>
  );
}
