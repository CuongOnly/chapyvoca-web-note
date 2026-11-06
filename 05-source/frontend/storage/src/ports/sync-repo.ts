/**
 * @file 05-source/frontend/storage/src/ports/sync-repo.ts
 * @purpose Cổng dữ liệu đồng bộ: tiết học (phiên cục bộ → lớp) và liên kết lớp cục bộ ↔ máy chủ (id lớp, phiên, học sinh, tổ trên server)
 * @exports LessonLink, ClassLink, SyncRepo
 * @reuses -
 * @standards CC-04, SEC-12 (chỉ id, không thông tin đăng nhập), openspec sync-v1
 * @change openspec/changes/sync-v1
 */

/** Một tiết học cục bộ thuộc lớp nào. */
export interface LessonLink { readonly sessionId: string; readonly classId: string; readonly startedAt: number }

/** Liên kết một lớp cục bộ với bản trên máy chủ (bảng ánh xạ id). */
export interface ClassLink {
  readonly classId: string;
  readonly serverClassId: string;
  readonly students: Readonly<Record<string, string>>;
  readonly teams: Readonly<Record<string, string>>;
  readonly sessions: Readonly<Record<string, string>>;
}

/** Kho dữ liệu đồng bộ. */
export interface SyncRepo {
  /** Ghi nhận một tiết học (gọi một lần khi tiết bắt đầu). */
  recordLesson(lesson: LessonLink): Promise<void>;
  /** Tiết học của một phiên (undefined = phiên cũ chưa có liên kết). */
  lessonOf(sessionId: string): Promise<LessonLink | undefined>;
  /** Liên kết của một lớp. */
  linkOf(classId: string): Promise<ClassLink | undefined>;
  /** Lưu (ghi đè) liên kết của một lớp. */
  saveLink(link: ClassLink): Promise<void>;
}
