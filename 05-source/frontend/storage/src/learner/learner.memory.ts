/**
 * @file 05-source/frontend/storage/src/learner/learner.memory.ts
 * @purpose Kho người học trong bộ nhớ (test, trình duyệt chặn IndexedDB) — cùng hợp đồng với bản Dexie
 * @exports createMemoryLearnerRepo
 * @reuses ports/learner-repo, learner/learner-common, validate (clampLimit)
 * @standards CC-13 (một bộ test hợp đồng)
 * @change openspec/changes/zh-learning
 */
import { ok, type ActivityRow, type LearnProgressRow, type ScheduleRow } from "@classplay/schemas";
import { MAX_ACTIVITY_ROWS, type LearnerRepo } from "../ports/learner-repo";
import { clampLimit } from "../validate";
import { checkActivity, checkProgress, checkSchedule, EMPTY_ROLLUP, progressKey, rollIn, totalsOf, type Rollup } from "./learner-common";

/** Tạo kho bộ nhớ. */
export function createMemoryLearnerRepo(): LearnerRepo {
  const progress = new Map<string, LearnProgressRow>();
  const activity: ActivityRow[] = [];
  const schedule = new Map<string, ScheduleRow>();
  let rollup: Rollup = EMPTY_ROLLUP;
  return {
    progressOf: (kind) => Promise.resolve(new Map([...progress.values()].filter((p) => p.kind === kind).map((p) => [p.itemId, p.progress]))),
    progressGet: (kind, itemId) => Promise.resolve(progress.get(progressKey(kind, itemId))?.progress),
    saveProgress: (kind, itemId, p) => {
      const r = checkProgress(kind, itemId, p);
      if (r.ok) progress.set(r.value.key, r.value);
      return Promise.resolve(r.ok ? ok(undefined) : r);
    },
    logActivity: (row) => {
      const r = checkActivity(row);
      if (r.ok) { activity.push(r.value); if (activity.length > MAX_ACTIVITY_ROWS) rollup = rollIn(rollup, activity.splice(0, activity.length - MAX_ACTIVITY_ROWS)); }
      return Promise.resolve(r.ok ? ok(undefined) : r);
    },
    activitySince: (since, limit) => Promise.resolve([...activity].filter((a) => a.at > since).sort((a, b) => a.at - b.at).slice(0, clampLimit(limit))),
    recentActivity: (limit) => Promise.resolve([...activity].sort((a, b) => b.at - a.at).slice(0, clampLimit(limit))),
    totals: () => Promise.resolve(totalsOf(progress.values(), activity, rollup)),
    schedule: () => Promise.resolve([...schedule.values()].sort((a, b) => a.date.localeCompare(b.date))),
    saveSchedule: (row) => {
      const r = checkSchedule(row);
      if (r.ok) schedule.set(r.value.id, r.value);
      return Promise.resolve(r.ok ? ok(undefined) : r);
    },
    deleteSchedule: (id) => { schedule.delete(id); return Promise.resolve(); },
  };
}
