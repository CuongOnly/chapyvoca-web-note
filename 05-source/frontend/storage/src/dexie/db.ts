/**
 * @file 05-source/frontend/storage/src/dexie/db.ts
 * @purpose Lược đồ Dexie của CSDL `classplay-data`: v1 (lớp, sự kiện, câu hỏi), v2 (tiết học, liên kết máy chủ — sync-v1)
 * @exports DataDb, EventRow, createDb
 * @reuses schemas (ClassRecord, ClassEvent), contracts (Question)
 * @standards CC-04, SEC-12 (IndexedDB, không localStorage; không thông tin đăng nhập)
 * @change openspec/changes/storage-local
 */
import type { Question } from "@classplay/contracts";
import type { ClassEvent, ClassRecord } from "@classplay/schemas";
import { Dexie, type Table } from "dexie";
import type { ClassLink, LessonLink } from "../ports/sync-repo";

/** Dòng sự kiện: IndexedDB không đánh chỉ mục boolean nên `synced` là 0 | 1; `order` tăng dần = thứ tự ghi. */
export interface EventRow {
  readonly deviceId: string;
  readonly seq: number;
  readonly sessionId: string;
  readonly synced: 0 | 1;
  readonly order: number;
  readonly event: ClassEvent;
}

/** Ảnh câu hỏi (ADR-0020): Blob gốc, không nén lại. */
export interface AssetRow { readonly id: string; readonly blob: Blob; readonly type: string; readonly createdAt: number }

/** CSDL dữ liệu lớp học. */
export interface DataDb {
  readonly dexie: Dexie;
  readonly classes: Table<ClassRecord, string>;
  readonly events: Table<EventRow, [string, number]>;
  readonly questions: Table<Question, string>;
  readonly lessons: Table<LessonLink, string>;
  readonly links: Table<ClassLink, string>;
  readonly assets: Table<AssetRow, string>;
}

/** Mở (hoặc tạo) CSDL `name`. Thêm version mới ở cuối, không sửa version cũ. */
export function createDb(name = "classplay-data"): DataDb {
  const dexie = new Dexie(name);
  dexie.version(1).stores({
    classes: "id, updatedAt",
    events: "[deviceId+seq], sessionId, order, [synced+order]",
    questions: "id",
  });
  dexie.version(2).stores({ lessons: "sessionId, classId", links: "classId" }); // sync-v1: tiết học → lớp, liên kết máy chủ
  dexie.version(3).stores({ assets: "id" }); // add-picture-match: ảnh câu hỏi (ADR-0020)
  return {
    dexie,
    classes: dexie.table<ClassRecord, string>("classes"),
    events: dexie.table<EventRow, [string, number]>("events"),
    questions: dexie.table<Question, string>("questions"),
    lessons: dexie.table<LessonLink, string>("lessons"),
    links: dexie.table<ClassLink, string>("links"),
    assets: dexie.table<AssetRow, string>("assets"),
  };
}
