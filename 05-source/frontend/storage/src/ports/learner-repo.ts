/**
 * @file 05-source/frontend/storage/src/ports/learner-repo.ts
 * @purpose Cổng kho dữ liệu người tự học (tiến độ SRS, sao, hoạt động/XP, lịch học); ghi luôn qua Zod (learner.schema); một bộ test hợp đồng cho memory + Dexie
 * @exports LearnerRepo, LearnerTotals, MAX_ACTIVITY_ROWS
 * @reuses schemas (LearnKind, LearnProgressRow, ActivityRow, ScheduleRow, Result, ValidationError), domain (SrsProgress)
 * @standards CC-05 (ghi sai → Result), SEC-24, ADR-0015
 * @change openspec/changes/zh-learning
 */
import type { SrsProgress } from "@classplay/domain";
import type { ActivityRow, LearnKind, Result, ScheduleRow, ValidationError } from "@classplay/schemas";

/** Số dòng nhật ký hoạt động giữ lại (cũ hơn bị bỏ — chặn phình bộ nhớ máy). */
export const MAX_ACTIVITY_ROWS = 5000;

/** Số liệu tổng cho thẻ học viên + bản đồ. */
export interface LearnerTotals { readonly xp: number; readonly memorized: number; readonly reviewed: number; /** Đã trả lời đúng ≥ 1 lần ở bất kỳ đâu. */ readonly learned: number; readonly days: readonly string[] }

/** Kho dữ liệu người học. */
export interface LearnerRepo {
  /** Tiến độ của mọi mục một loại (itemId → tiến độ). */
  progressOf(kind: LearnKind): Promise<ReadonlyMap<number, SrsProgress>>;
  /** Tiến độ của MỘT mục (đọc theo khoá, không quét bảng). */
  progressGet(kind: LearnKind, itemId: number): Promise<SrsProgress | undefined>;
  /** Ghi tiến độ một mục. */
  saveProgress(kind: LearnKind, itemId: number, progress: SrsProgress): Promise<Result<void, ValidationError>>;
  /** Ghi một hoạt động (XP ≥ 0); nhật ký giữ tối đa MAX_ACTIVITY_ROWS dòng mới nhất. */
  logActivity(row: ActivityRow): Promise<Result<void, ValidationError>>;
  /** Hoạt động MỚI HƠN mốc `since` (ms), cũ trước, tối đa `limit` — đọc theo chỉ mục `at` (đồng bộ lên tài khoản). */
  activitySince(since: number, limit: number): Promise<readonly ActivityRow[]>;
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
