/**
 * @file 05-source/frontend/storage/src/ports/learner-repo.ts
 * @purpose Cổng kho dữ liệu người tự học (tiến độ SRS, sao, hoạt động/XP, lịch học); ghi luôn qua Zod (learner.schema); một bộ test hợp đồng cho memory + Dexie
 * @exports LearnerRepo, LearnerTotals
 * @reuses schemas (LearnKind, LearnProgressRow, ActivityRow, ScheduleRow, Result, ValidationError), domain (SrsProgress)
 * @standards CC-05 (ghi sai → Result), SEC-24, ADR-0015
 * @change openspec/changes/zh-learning
 */
import type { SrsProgress } from "@classplay/domain";
import type { ActivityRow, LearnKind, Result, ScheduleRow, ValidationError } from "@classplay/schemas";

/** Số liệu tổng cho thẻ học viên + bản đồ. */
export interface LearnerTotals { readonly xp: number; readonly memorized: number; readonly reviewed: number; readonly days: readonly string[] }

/** Kho dữ liệu người học. */
export interface LearnerRepo {
  /** Tiến độ của mọi mục một loại (itemId → tiến độ). */
  progressOf(kind: LearnKind): Promise<ReadonlyMap<number, SrsProgress>>;
  /** Ghi tiến độ một mục. */
  saveProgress(kind: LearnKind, itemId: number, progress: SrsProgress): Promise<Result<void, ValidationError>>;
  /** Ghi một hoạt động (XP ≥ 0). */
  logActivity(row: ActivityRow): Promise<Result<void, ValidationError>>;
  /** Hoạt động gần nhất trước (tối đa `limit`). */
  recentActivity(limit: number): Promise<readonly ActivityRow[]>;
  /** Tổng XP, số mục đã thuộc / đã ôn, các ngày có học. */
  totals(): Promise<LearnerTotals>;
  /** Lịch học (theo ngày tăng dần). */
  schedule(): Promise<readonly ScheduleRow[]>;
  /** Lưu (thêm/sửa) một mục lịch. */
  saveSchedule(row: ScheduleRow): Promise<Result<void, ValidationError>>;
  /** Xoá một mục lịch. */
  deleteSchedule(id: string): Promise<void>;
}
