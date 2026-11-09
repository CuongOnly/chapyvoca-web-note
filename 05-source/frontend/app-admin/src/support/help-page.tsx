/**
 * @file 05-source/frontend/app-admin/src/support/help-page.tsx
 * @purpose Bài hướng dẫn cho trợ lý Chapy: danh sách (đã xuất bản / nháp) + form thêm/sửa (tiêu đề, nội dung chữ thường, xuất bản) + xoá — bài đã xuất bản thành tư liệu để Chapy trả lời câu hỏi về cách dùng web
 * @exports HelpPage
 * @reuses @classplay/api-client (getHelpArticles, adminSetHelpArticle, adminDeleteHelpArticle, toUserMessageKey), form-value, i18n/t
 * @standards SEC-07 (kiểm ở server), WCAG (nhãn), ADR-0018
 * @change openspec/changes/add-chapy-assistant
 */
import { adminDeleteHelpArticle, adminSetHelpArticle, getHelpArticles, toUserMessageKey } from "@classplay/api-client";
import type { HelpArticle } from "@classplay/schemas";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { field } from "../form-value";
import { t } from "../i18n/t";

const EMPTY: HelpArticle = { id: null, title: "", body: "", published: true };

/** Form bài. */
function ArticleForm({ draft, onSaved }: { readonly draft: HelpArticle; readonly onSaved: () => void }): ReactNode {
  const [error, setError] = useState("");
  const submit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const body = { id: draft.id, title: field(d, "title"), body: field(d, "body"), published: d.get("published") === "on" };
    void adminSetHelpArticle({ body }).then((r) => { if (r.ok) { setError(""); onSaved(); } else setError(t(toUserMessageKey(r.error))); });
  };
  return (
    <form className="ad-card ad-form" onSubmit={submit} key={draft.id ?? "new"}>
      <h2>{t(draft.id ? "admin.help.edit" : "admin.help.add")}</h2>
      <label>{t("admin.help.title")}<input name="title" defaultValue={draft.title} minLength={2} maxLength={160} required /></label>
      <label>{t("admin.help.body")}<textarea name="body" defaultValue={draft.body} rows={8} maxLength={20000} required className="ad-textarea" /></label>
      <label className="ad-check"><input type="checkbox" name="published" defaultChecked={draft.published} /> {t("admin.help.published")}</label>
      {error && <p className="ad-error" role="alert">{error}</p>}
      <button type="submit" className="cp-button cp-button--primary">{t("admin.help.save")}</button>
    </form>
  );
}

/** Trang bài hướng dẫn. */
export function HelpPage(): ReactNode {
  const [list, setList] = useState<readonly HelpArticle[]>([]);
  const [draft, setDraft] = useState<HelpArticle>(EMPTY);
  const load = (): void => { void getHelpArticles().then((r) => { if (r.ok) setList(r.value.articles); }); };
  useEffect(load, []);
  const remove = (id: string | null): void => { if (id && confirm(t("admin.help.confirmDelete"))) void adminDeleteHelpArticle({ body: { id } }).then(load); };
  return (
    <section className="ad-stack" aria-labelledby="ad-help-h">
      <h1 id="ad-help-h">{t("admin.tab.help")}</h1>
      <p className="ad-muted">{t("admin.help.hint")}</p>
      <ArticleForm draft={draft} onSaved={() => { setDraft(EMPTY); load(); }} />
      <ul className="ad-articles">
        {list.map((a) => (
          <li key={a.id} className="ad-card ad-article">
            <strong>{a.title}</strong> <span className="ad-meta">{t(a.published ? "admin.help.isPublished" : "admin.help.isDraft")}</span>
            <p className="ad-article__body">{a.body.slice(0, 200)}</p>
            <div className="ad-inline">
              <button type="button" className="cp-button" onClick={() => { setDraft(a); scrollTo({ top: 0 }); }}>{t("admin.words.editBtn")}</button>
              <button type="button" className="cp-button ad-ghost" onClick={() => { remove(a.id); }}>{t("admin.words.delete")}</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
