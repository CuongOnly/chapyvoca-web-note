/**
 * @file 05-source/frontend/app-classroom/src/routes/schedule/schedule-page.tsx
 * @purpose Lịch học (/lich-hoc): số liệu (chuỗi ngày, XP, đã thuộc), thêm kế hoạch theo ngày, đánh dấu xong (+5 XP lần đầu), xoá; nhật ký hoạt động gần đây
 * @exports SchedulePage
 * @reuses app/learner, site/site-layout, shell-context, schemas (ScheduleRow, ActivityRow)
 * @standards rule 6 (XP chỉ cộng), WCAG (form có nhãn), MOB (≥ 48 px), ADR-0015
 * @change openspec/changes/zh-learning
 */
import type { ActivityRow, ScheduleRow } from "@classplay/schemas";
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { awardXp, learner, todayKey, useLearnerTotals } from "../../app/learner";
import { useT } from "../../app/shell-context";
import { Toggle } from "../learn/learn-bits";
import { SiteLayout } from "../site/site-layout";
import "../home/home.css";
import "../learn/learn.css";

const DONE_XP = 5;
const RECENT = 8;

/** Số liệu tổng. */
function Stats(): ReactNode {
  const t = useT();
  const s = useLearnerTotals();
  const items = [["schedule.streak", s?.streak ?? 0], ["schedule.xp", s?.xp ?? 0], ["schedule.memorized", s?.memorized ?? 0], ["schedule.reviewed", s?.reviewed ?? 0]] as const;
  return <ul className="sc-stats">{items.map(([k, v]) => <li key={k} className="sc-stat"><b className="sc-stat__n">{v}</b><span>{t(k)}</span></li>)}</ul>;
}

/** Form thêm kế hoạch. */
function AddPlan({ onAdd }: { readonly onAdd: (date: string, plan: string) => void }): ReactNode {
  const t = useT();
  const [date, setDate] = useState(todayKey());
  const [plan, setPlan] = useState("");
  const submit = (e: FormEvent): void => { e.preventDefault(); if (plan.trim()) { onAdd(date, plan.trim()); setPlan(""); } };
  return (
    <form className="sc-form" onSubmit={submit}>
      <label className="sc-field">{t("schedule.date")}<input type="date" value={date} required onChange={(e) => { setDate(e.target.value); }} /></label>
      <label className="sc-field sc-field--grow">{t("schedule.plan")}<input value={plan} maxLength={300} required placeholder={t("schedule.planHint")} onChange={(e) => { setPlan(e.target.value); }} data-testid="plan-input" /></label>
      <button type="submit" className="cp-button cp-button--primary" data-testid="plan-add">{t("schedule.add")}</button>
    </form>
  );
}

/** Một mục lịch. */
function PlanRow({ row, onToggle, onDelete }: { readonly row: ScheduleRow; readonly onToggle: () => void; readonly onDelete: () => void }): ReactNode {
  const t = useT();
  return (
    <li className={row.done ? "sc-row is-done" : "sc-row"}>
      <Toggle on={row.done} onChange={onToggle} label={`${row.date} · ${row.plan}`} testId="plan-done" />
      <button type="button" className="cp-button cp-button--quiet" onClick={onDelete}>{t("schedule.delete")}</button>
    </li>
  );
}

/** Danh sách lịch + nhật ký (đọc lại sau mỗi thay đổi). */
function usePlans(): { readonly plans: readonly ScheduleRow[]; readonly recent: readonly ActivityRow[]; readonly reload: () => void } {
  const [plans, setPlans] = useState<readonly ScheduleRow[]>([]);
  const [recent, setRecent] = useState<readonly ActivityRow[]>([]);
  const reload = useCallback(() => { void Promise.all([learner().schedule(), learner().recentActivity(RECENT)]).then(([p, r]) => { setPlans(p); setRecent(r); }); }, []);
  useEffect(reload, [reload]);
  return { plans, recent, reload };
}

/** Lịch học. */
export function SchedulePage(): ReactNode {
  const t = useT();
  const { plans, recent, reload } = usePlans();
  const add = (date: string, plan: string): void => { void learner().saveSchedule({ id: `p-${String(Date.now())}`, date, plan, done: false, awarded: false }).then(reload, reload); };
  const toggle = (row: ScheduleRow): void => {
    const first = !row.done && !row.awarded; // XP chỉ cho lần hoàn thành đầu
    void learner().saveSchedule({ ...row, done: !row.done, awarded: row.awarded || first })
      .then(async () => { if (first) await awardXp("schedule", t("schedule.logLine"), DONE_XP); reload(); }, reload);
  };
  return (
    <SiteLayout testId="schedule-ready">
      <div className="hm-hello"><h1 className="hm-h1">{t("site.nav.schedule")}</h1><p className="hm-lead">{t("schedule.lead")}</p></div>
      <Stats />
      <section className="ln-panel">
        <AddPlan onAdd={add} />
        {plans.length === 0 ? <p className="ln-msg">{t("schedule.empty")}</p>
          : <ul className="sc-list">{plans.map((p) => <PlanRow key={p.id} row={p} onToggle={() => { toggle(p); }} onDelete={() => { void learner().deleteSchedule(p.id).then(reload); }} />)}</ul>}
      </section>
      <section className="ln-panel">
        <h2 className="hm-title">{t("schedule.recent")}</h2>
        {recent.length === 0 ? <p className="ln-msg">{t("schedule.noActivity")}</p>
          : <ul className="sc-list">{recent.map((a) => <li key={a.at} className="sc-row"><span><b>{a.day}</b> · {a.detail}</span><span className="sc-xp">+{a.xp} XP</span></li>)}</ul>}
      </section>
    </SiteLayout>
  );
}
