/**
 * @file 05-source/frontend/app-admin/src/people/teacher-form.tsx
 * @purpose Tạo tài khoản giáo viên / quản trị trường; sau khi tạo hiện mã ghi danh một lần cho quản trị chuyển riêng cho giáo viên
 * @exports TeacherForm
 * @reuses api-client (adminCreateTeacher, toUserMessageKey), i18n/t
 * @standards SEC-01 (mật khẩu không giữ sau khi gửi; mã không lưu), SEC-12, rule 7, MOB
 * @change openspec/changes/add-admin-console
 */
import { adminCreateTeacher, toUserMessageKey } from "@classplay/api-client";
import { useState, type FormEvent } from "react";
import { field } from "../form-value";
import { t } from "../i18n/t";

/** Mã vừa cấp. */
interface Issued { readonly name: string; readonly code: string }

/** Biểu mẫu tạo giáo viên. */
export function TeacherForm({ schools }: { readonly schools: readonly { readonly schoolId: string; readonly name: string }[] }) {
  const [issued, setIssued] = useState<Issued | null>(null);
  const [error, setError] = useState("");
  const submit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    const body = { name: field(d, "name"), email: field(d, "email"), password: field(d, "password"),
      schoolId: field(d, "schoolId"), role: field(d, "role", "teacher") };
    void adminCreateTeacher({ body }).then((r) => {
      if (!r.ok) { setError(t(toUserMessageKey(r.error))); return; }
      form.reset(); // xoá mật khẩu khỏi ô nhập ngay
      setError("");
      setIssued({ name: body.name, code: r.value.enrollmentCode });
    });
  };
  return (
    <section className="cp-card ad-group" aria-labelledby="ad-teachers">
      <h2 id="ad-teachers">{t("admin.people.teachers")}</h2>
      <form className="ad-form" onSubmit={submit}>
        <label>{t("admin.people.name")}<input name="name" required maxLength={120} /></label>
        <label>{t("admin.signIn.email")}<input name="email" type="email" required maxLength={254} autoComplete="off" /></label>
        <label>{t("admin.people.school")}<select name="schoolId" className="cp-select" required>{schools.map((s) => <option key={s.schoolId} value={s.schoolId}>{s.name}</option>)}</select></label>
        <label>{t("admin.people.role")}<select name="role" className="cp-select">
          <option value="teacher">{t("admin.people.role.teacher")}</option><option value="school_admin">{t("admin.people.role.school_admin")}</option>
        </select></label>
        <label>{t("admin.people.password")}<input name="password" type="password" required minLength={12} maxLength={128} autoComplete="new-password" /></label>
        <button className="cp-button" type="submit" disabled={schools.length === 0}>{t("admin.people.create")}</button>
      </form>
      <p className="ad-error" role="alert">{error}</p>
      {issued && (
        <div className="ad-code" role="status">
          <strong>{t("admin.people.codeTitle")}</strong>
          <code>{issued.code}</code>
          <small>{t("admin.people.codeHelp", { name: issued.name })}</small>
        </div>
      )}
    </section>
  );
}
