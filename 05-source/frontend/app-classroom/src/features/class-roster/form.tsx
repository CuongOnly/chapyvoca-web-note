/**
 * @file 05-source/frontend/app-classroom/src/features/class-roster/form.tsx
 * @purpose Form "Lớp mới": tên lớp, khối, dán danh sách (mỗi dòng một họ tên), số tổ; lỗi thân thiện, không lưu gì khi sai
 * @exports NewClassForm
 * @reuses ./model, shell-context, ui THEME_IDS
 * @standards UX-01..03, MOB-01..05 (ô nhập ≥ 48 px), rule 7 (chữ qua khoá i18n), SEC-24
 * @change openspec/changes/roster-editor
 */
import type { GradeBand } from "@classplay/contracts";
import { err, type ClassRecord, type Result } from "@classplay/schemas";
import { THEME_IDS } from "@classplay/ui";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { useShell } from "../../app/shell-context";
import { buildClass, MAX_TEAMS_UI, parseNames } from "./model";

const isBand = (v: string): v is GradeBand => THEME_IDS.some((id) => id === v);
const TEAM_OPTIONS = Array.from({ length: MAX_TEAMS_UI + 1 }, (_, i) => i).filter((n) => n !== 1);
const DEFAULT_TEAMS = 4;

/** Giá trị chuỗi của ô `key` trong form. */
const field = (d: FormData, key: string): string => { const v = d.get(key); return typeof v === "string" ? v : ""; };

/** Đọc form → lớp đã kiểm tra, hoặc khoá i18n của lỗi. */
function readForm(form: HTMLFormElement, band: GradeBand, teamName: (n: number) => string): Result<ClassRecord, string> {
  const data = new FormData(form);
  const names = parseNames(field(data, "names"));
  if (!names.ok) return err(`roster.error.${names.error}`);
  const built = buildClass(
    { name: field(data, "name"), gradeBand: band, teamCount: Number.parseInt(field(data, "teams"), 10) || 0, names: names.value },
    { newId: () => crypto.randomUUID(), now: Date.now(), teamName },
  );
  return built.ok ? built : err("roster.error.invalid");
}

/** Form tạo lớp; `onSave` trả false nếu kho từ chối. */
export function NewClassForm(props: { readonly onSave: (c: ClassRecord) => Promise<boolean>; readonly onCancel: () => void }): ReactNode {
  const { state, t } = useShell();
  const id = useId();
  const [band, setBand] = useState<GradeBand>(state.gradeBand);
  const [error, setError] = useState<string | null>(null);
  const submit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const built = readForm(e.currentTarget, band, (n) => t("roster.teamName", { n }));
    if (!built.ok) { setError(t(built.error)); return; }
    void props.onSave(built.value).then((saved) => { if (!saved) setError(t("roster.error.invalid")); });
  };
  return (
    <form className="cp-stack cr-roster__form" onSubmit={submit} noValidate aria-describedby={error ? `${id}-err` : undefined}>
      <label className="cp-field"><span>{t("roster.name")}</span>
        <input className="cr-input" name="name" required maxLength={60} autoComplete="off" data-testid="roster-name" placeholder={t("roster.namePlaceholder")} />
      </label>
      <label className="cp-field"><span>{t("console.theme")}</span>
        <select className="cp-select" value={band} onChange={(e) => { if (isBand(e.target.value)) setBand(e.target.value); }}>
          {THEME_IDS.map((b) => <option key={b} value={b}>{t(`theme.${b}`)}</option>)}
        </select>
      </label>
      <label className="cp-field"><span>{t("roster.names")}</span>
        <textarea className="cr-input cr-input--area" name="names" rows={8} spellCheck={false} data-testid="roster-names" placeholder={t("roster.namesHint")} />
      </label>
      <label className="cp-field"><span>{t("roster.teams")}</span>
        <select className="cp-select" name="teams" defaultValue={String(DEFAULT_TEAMS)} data-testid="roster-teams">
          {TEAM_OPTIONS.map((n) => <option key={n} value={String(n)}>{n === 0 ? t("roster.noTeams") : String(n)}</option>)}
        </select>
      </label>
      {error && <p className="cr-error" id={`${id}-err`} role="alert" data-testid="roster-error">{error}</p>}
      <div className="cp-toolbar">
        <button type="submit" className="cp-button cp-button--primary" data-testid="roster-save">{t("roster.save")}</button>
        <button type="button" className="cp-button cp-button--quiet" onClick={props.onCancel}>{t("roster.cancel")}</button>
      </div>
    </form>
  );
}
