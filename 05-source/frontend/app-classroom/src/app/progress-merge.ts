/**
 * @file 05-source/frontend/app-classroom/src/app/progress-merge.ts
 * @purpose Gộp tiến độ học trên máy với bản trên tài khoản (thuần, có test): lần trả lời MỚI hơn quyết định trạng thái / lịch ôn / sao; số lần ôn + số lần đúng lấy LỚN NHẤT (đã học ở máy nào cũng không mất); chuyển dòng máy ↔ dòng trên dây
 * @exports mergeRemote, toWire, fromWire
 * @reuses domain (correctOf, SrsProgress), schemas (ProgressSyncRow, LearnKind)
 * @standards ALG (gộp giao hoán với CSDL api.learner_save_progress), rule 6 (không mất thành tích)
 * @change openspec/changes/add-progress-sync
 */
import { correctOf, type SrsProgress } from "@classplay/domain";
import type { LearnKind, ProgressSyncRow } from "@classplay/schemas";

/** Dòng trên dây → tiến độ trên máy. */
export function fromWire(r: ProgressSyncRow): SrsProgress {
  return { status: r.status, reviews: r.reviews, intervalDays: r.intervalDays, lastAt: r.lastAt, dueAt: r.dueAt, flagged: r.flagged, correct: r.correct };
}

/** Tiến độ trên máy → dòng trên dây. */
export function toWire(kind: LearnKind, id: number, p: SrsProgress): ProgressSyncRow {
  return { kind, id, status: p.status, reviews: p.reviews, correct: correctOf(p), intervalDays: p.intervalDays, lastAt: p.lastAt, dueAt: p.dueAt, flagged: p.flagged };
}

/** Bản gộp cần ghi xuống máy, hoặc null khi máy đã đủ mới. */
export function mergeRemote(local: SrsProgress | undefined, remote: ProgressSyncRow): SrsProgress | null {
  const r = fromWire(remote);
  if (!local) return r;
  const reviews = Math.max(local.reviews, r.reviews);
  const correct = Math.max(correctOf(local), remote.correct);
  const base = (r.lastAt ?? 0) > (local.lastAt ?? 0) ? r : local;
  if (base === local && reviews === local.reviews && correct === correctOf(local)) return null;
  return { ...base, reviews, correct };
}
