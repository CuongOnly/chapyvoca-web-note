/**
 * @file 05-source/frontend/app-admin/src/words/words-page.tsx
 * @purpose Trang "Từ điển tiếng Trung" của admin: thêm/sửa từ (chữ Hán, pinyin, nghĩa, loại từ, Hán Việt) để Góc học tập tra được khi người học rê/chạm vào từ trong câu; tìm kiếm, sửa (điền lại form), xoá
 * @exports WordsPage
 * @reuses api-client (getZhWords, adminSetWord, adminDeleteWord, toUserMessageKey), schemas (ZhWordInput), form-value, i18n/t
 * @standards SEC-04 (chỉ admin ghi — server kiểm), SEC-24 (Zod ở server + client), UX (một form), ADR-0015
 * @change openspec/changes/zh-learning-plus
 */
import { adminDeleteWord, adminSetWord, getZhWords, toUserMessageKey } from "@classplay/api-client";
import type { ZhWordInput } from "@classplay/schemas";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { field } from "../form-value";
import { t } from "../i18n/t";

const EMPTY: ZhWordInput = { zh: "", pinyin: "", meaning: "", wordType: "", hanViet: "" };
const FIELDS = ["zh", "pinyin", "meaning", "wordType", "hanViet"] as const;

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
    <form className="ad-card ad-form" onSubmit={submit} key={draft.zh}>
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

/** Trang từ điển. */
export function WordsPage(): ReactNode {
  const [words, setWords] = useState<readonly ZhWordInput[]>([]);
  const [draft, setDraft] = useState<ZhWordInput>(EMPTY);
  const [query, setQuery] = useState("");
  const load = (): void => { void getZhWords().then((r) => { if (r.ok) setWords(r.value.words); }); };
  useEffect(load, []);
  const shown = words.filter((w) => !query || w.zh.includes(query) || w.pinyin.toLowerCase().includes(query.toLowerCase()) || w.meaning.toLowerCase().includes(query.toLowerCase()));
  const remove = (zh: string): void => { void adminDeleteWord({ body: { zh } }).then(load); };
  return (
    <section className="ad-stack" aria-labelledby="ad-words-h">
      <h1 id="ad-words-h">{t("admin.tab.words")}</h1>
      <p className="ad-muted">{t("admin.words.hint")}</p>
      <WordForm draft={draft} onSaved={() => { setDraft(EMPTY); load(); }} />
      <label className="ad-field">{t("admin.words.search")}<input type="search" value={query} onChange={(e) => { setQuery(e.target.value); }} /></label>
      <p className="ad-muted" role="status">{t("admin.words.count", { n: shown.length })}</p>
      <div className="ad-scroll"><table className="ad-table">
        <thead><tr><th>{t("admin.words.zh")}</th><th>{t("admin.words.pinyin")}</th><th>{t("admin.words.meaning")}</th><th>{t("admin.words.wordType")}</th><th /></tr></thead>
        <tbody>
          {shown.map((w) => (
            <tr key={w.zh}>
              <td lang="zh">{w.zh}</td><td>{w.pinyin}</td><td>{w.meaning}</td><td>{w.wordType}</td>
              <td className="ad-row-actions">
                <button type="button" className="cp-button" onClick={() => { setDraft(w); scrollTo({ top: 0 }); }}>{t("admin.words.editBtn")}</button>
                <button type="button" className="cp-button ad-ghost" onClick={() => { remove(w.zh); }}>{t("admin.words.delete")}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </section>
  );
}
