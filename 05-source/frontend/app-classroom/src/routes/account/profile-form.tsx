/**
 * @file 05-source/frontend/app-classroom/src/routes/account/profile-form.tsx
 * @purpose Form đăng ký phụ / sửa hồ sơ học viên: tên hiển thị (điền sẵn tên Google), trình độ HSK hiện tại, bạn là ai, mục tiêu, phút mỗi ngày, ẩn tên trên bảng thi đua — chip radio lớn (một chạm), kiểm bằng cùng schema với server, lỗi hiện ngay dưới ô
 * @exports ProfileForm
 * @reuses schemas (learnerProfileSchema, LEARNER_*), app/account (saveProfile), learn/learn-bits (Toggle), shell-context
 * @standards UX (một thao tác mỗi lựa chọn, mặc định hợp lý), WCAG (fieldset/legend, radiogroup, aria-invalid, role=alert), MOB (chip ≥ 48 px), SEC-07
 * @change openspec/changes/add-google-sign-in
 */
import { LEARNER_GOALS, LEARNER_LEVELS, LEARNER_PERSONAS, learnerProfileSchema, type LearnerProfile } from "@classplay/schemas";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { saveProfile } from "../../app/account";
import { useT } from "../../app/shell-context";
import { useSiteSettings } from "../../app/site-settings-context";
import { Toggle } from "../learn/learn-bits";
import "../learn/learn.css"; // .ln-chip, .ln-toggle khi form nạp lười trong LearnGate
import "./account.css"; // form dùng cả ở trang cá nhân lẫn bước hỏi trình độ trong cổng học (learn-gate) → nạp style tại chỗ

const MINUTES = [5, 10, 15, 20, 30, 45, 60] as const;
const NAME_LIMIT = 40;
const DEFAULT_MINUTES = 15;
const PERSONA_ICON: ReadonlyMap<string, string> = new Map([["pupil", "🎒"], ["student", "🎓"], ["teacher", "🧑‍🏫"], ["worker", "💼"], ["other", "🌟"]]);
const GOAL_ICON: ReadonlyMap<string, string> = new Map([["talk", "💬"], ["exam", "📝"], ["work", "🏢"], ["travel", "✈️"], ["culture", "🏮"]]);

type DraftProfile = Omit<LearnerProfile, "hskLevel"> & { readonly hskLevel: LearnerProfile["hskLevel"] | null };

/** Một nhóm chip chọn một. */
function Choice<T extends string | number>({ legend, items, value, onPick, label, name, hint, error }: {
  readonly legend: string; readonly items: readonly T[]; readonly value: T | null; readonly onPick: (v: T) => void;
  readonly label: (v: T) => string; readonly name: string; readonly hint?: string | undefined; readonly error?: string | undefined;
}): ReactNode {
  return (
    <fieldset className="ac-field">
      <legend className="ac-legend">{legend}</legend>
      <div className="ac-chips" role="radiogroup" aria-label={legend}>
        {items.map((v) => (
          <button key={String(v)} type="button" role="radio" aria-checked={v === value} className="ln-chip ac-chip" onClick={() => { onPick(v); }} data-testid={`${name}-${String(v)}`}>{label(v)}</button>
        ))}
      </div>
      {error ? <p className="ac-error" role="alert" data-testid={`profile-${name}-error`}>{error}</p> : hint ? <p className="hm-note">{hint}</p> : null}
    </fieldset>
  );
}

/** Hồ sơ mặc định cho người mới (khi bắt buộc chọn trình độ → để trống hskLevel). */
const fresh = (name: string, requireLevel: boolean): DraftProfile => ({
  displayName: name.slice(0, NAME_LIMIT), hskLevel: requireLevel ? null : "1", persona: "worker", goal: "talk", dailyMinutes: DEFAULT_MINUTES, hideName: false,
});

/** Lỗi từng ô (báo cùng lúc). */
interface FormErrors { readonly name: boolean; readonly level: boolean; readonly save: boolean }
const NO_ERRORS: FormErrors = { name: false, level: false, save: false };

/** Form hồ sơ; `onDone` sau khi lưu thành công. */
export function ProfileForm({ initial, googleName, onDone }: { readonly initial: LearnerProfile | null; readonly googleName: string; readonly onDone: () => void }): ReactNode {
  const t = useT();
  const nameId = useId();
  const requireLevel = useSiteSettings()["learning.requireLevelOnSignup"] !== false;
  const [p, setP] = useState<DraftProfile>(() => initial ?? fresh(googleName, requireLevel));
  const [error, setError] = useState<FormErrors>(NO_ERRORS);
  const [busy, setBusy] = useState(false);
  const patch = (x: Partial<DraftProfile>): void => { setP({ ...p, ...x }); setError(NO_ERRORS); };
  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    const parsed = learnerProfileSchema.safeParse({ ...p, hskLevel: p.hskLevel ?? "0" }); // kiểm tên độc lập với trình độ → báo MỌI lỗi một lượt
    if (!parsed.success || !p.hskLevel) { setError({ name: !parsed.success, level: !p.hskLevel, save: false }); return; }
    setBusy(true);
    const ok = await saveProfile({ ...parsed.data, hskLevel: p.hskLevel });
    setBusy(false);
    if (ok) onDone(); else setError({ ...NO_ERRORS, save: true });
  };
  return (
    <form className="ac-form" onSubmit={(e) => { void submit(e); }} noValidate data-testid="profile-form">
      <div className="ac-field">
        <label className="ac-legend" htmlFor={nameId}>{t("account.name")}</label>
        <input id={nameId} className="ac-input" value={p.displayName} maxLength={NAME_LIMIT} autoComplete="nickname" aria-invalid={error.name} aria-describedby={`${nameId}-hint`} onChange={(e) => { patch({ displayName: e.target.value }); }} data-testid="profile-name" />
        <p id={`${nameId}-hint`} className={error.name ? "ac-error" : "hm-note"} role={error.name ? "alert" : undefined}>{t(error.name ? "account.nameError" : "account.nameHint")}</p>
      </div>
      <Choice name="level" legend={t("account.level")} items={LEARNER_LEVELS} value={p.hskLevel} onPick={(v) => { patch({ hskLevel: v }); }} label={(v) => (v === "0" ? t("account.level0") : `HSK ${v}`)} hint={!initial && requireLevel ? t("account.levelRequiredHint") : undefined} error={error.level ? t("account.levelError") : undefined} />
      <Choice name="persona" legend={t("account.persona")} items={LEARNER_PERSONAS} value={p.persona} onPick={(v) => { patch({ persona: v }); }} label={(v) => `${PERSONA_ICON.get(v) ?? ""} ${t(`account.persona-${v}`)}`} />
      <Choice name="goal" legend={t("account.goal")} items={LEARNER_GOALS} value={p.goal} onPick={(v) => { patch({ goal: v }); }} label={(v) => `${GOAL_ICON.get(v) ?? ""} ${t(`account.goal-${v}`)}`} />
      <Choice name="minutes" legend={t("account.minutes")} items={MINUTES} value={MINUTES.find((m) => m === p.dailyMinutes) ?? DEFAULT_MINUTES} onPick={(v) => { patch({ dailyMinutes: v }); }} label={(v) => t("account.minutesN", { n: v })} />
      <Toggle on={p.hideName} onChange={(on) => { patch({ hideName: on }); }} label={t("account.hideName")} testId="profile-hide" />
      {error.save && <p className="ac-error" role="alert">{t("account.saveError")}</p>}
      <button type="submit" className="hm-play hm-play--big" disabled={busy} data-testid="profile-save">{t(initial ? "account.save" : "account.start")}</button>
    </form>
  );
}
