/**
 * @file 05-source/frontend/app-admin/src/people/people-page.tsx
 * @purpose Trang trường & giáo viên: danh sách + thêm trường; tạo tài khoản giáo viên/quản trị trường và hiện mã ghi danh MỘT lần (không lưu)
 * @exports PeoplePage
 * @reuses api-client (getAdminSchools, adminCreateSchool, adminCreateTeacher, toUserMessageKey), people/teacher-form
 * @standards SEC-01 (mật khẩu/mã chỉ trong state), rule 7, MOB
 * @change openspec/changes/add-admin-console
 */
import { adminCreateSchool, getAdminSchools, toUserMessageKey } from "@classplay/api-client";
import { useEffect, useState, type FormEvent } from "react";
import { field } from "../form-value";
import { t } from "../i18n/t";
import { TeacherForm } from "./teacher-form";

/** Một trường. */
interface School { readonly schoolId: string; readonly name: string }

/** Trang trường & giáo viên. */
export function PeoplePage() {
  const [schools, setSchools] = useState<readonly School[]>([]);
  const [error, setError] = useState("");
  const load = (): void => {
    void getAdminSchools().then((r) => { if (r.ok) setSchools(r.value.schools); else setError(t(toUserMessageKey(r.error))); });
  };
  useEffect(load, []);
  const addSchool = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = field(new FormData(form), "school").trim();
    void adminCreateSchool({ body: { name } }).then((r) => {
      if (!r.ok) { setError(t(toUserMessageKey(r.error))); return; }
      form.reset();
      load();
    });
  };
  return (
    <div className="ad-groups">
      <section className="cp-card ad-group" aria-labelledby="ad-schools">
        <h2 id="ad-schools">{t("admin.people.schools")}</h2>
        <ul className="ad-list">{schools.map((s) => <li key={s.schoolId}>{s.name}</li>)}</ul>
        <form className="ad-inline" onSubmit={addSchool}>
          <label>{t("admin.people.newSchool")}<input name="school" required maxLength={200} /></label>
          <button className="cp-button" type="submit">{t("admin.people.addSchool")}</button>
        </form>
        <p className="ad-error" role="alert">{error}</p>
      </section>
      <TeacherForm schools={schools} />
    </div>
  );
}
