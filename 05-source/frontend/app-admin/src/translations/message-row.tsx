/**
 * @file 05-source/frontend/app-admin/src/translations/message-row.tsx
 * @purpose Một dòng bản dịch: khoá + tiếng Việt chỉ đọc, ô tiếng Anh lưu khi rời ô; kiểm tham số {x} ngay tại chỗ (cùng hàm với server), báo bằng chữ + biểu tượng
 * @exports Message, MessageRow
 * @reuses api-client (setMessageEn, toUserMessageKey), @classplay/schemas (checkTranslation), i18n/t
 * @standards SEC-25, rule 7, UX (không chỉ dùng màu)
 * @change openspec/changes/add-translation-manager
 */
import { setMessageEn, toUserMessageKey } from "@classplay/api-client";
import { checkTranslation } from "@classplay/schemas";
import { useState } from "react";
import { t } from "../i18n/t";

/** Một khoá của danh mục. */
export interface Message { readonly key: string; readonly source: string; readonly vi: string; readonly en: string; readonly status: string }

/** Dòng bảng. */
export function MessageRow({ message }: { readonly message: Message }) {
  const [value, setValue] = useState(message.en);
  const [saved, setSaved] = useState(message.en);
  const [note, setNote] = useState("");
  const save = (): void => {
    if (value === saved) return;
    const c = checkTranslation(message.vi, value);
    if (!c.ok) { setNote(t("admin.i18n.problem." + c.error)); return; }
    void setMessageEn({ params: { key: message.key }, body: { en: c.value } }).then((r) => {
      if (r.ok) { setSaved(c.value); setNote(t("admin.settings.saved")); } else setNote(t(toUserMessageKey(r.error)));
    });
  };
  return (
    <tr>
      <td><code>{message.key}</code>{message.status === "obsolete" && <small> · {t("admin.i18n.filter.obsolete")}</small>}</td>
      <td lang="vi">{message.vi}</td>
      <td>
        <input lang="en" aria-label={t("admin.i18n.en") + " — " + message.key} value={value} onChange={(e) => { setValue(e.currentTarget.value); }} onBlur={save} />
        <small className="ad-note" role="status">{note}</small>
      </td>
    </tr>
  );
}
