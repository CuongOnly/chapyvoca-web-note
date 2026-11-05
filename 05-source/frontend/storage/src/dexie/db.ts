/**
 * @file 05-source/frontend/storage/src/dexie/db.ts
 * @purpose Lược đồ Dexie v1 của CSDL `classplay-data` (lớp, sự kiện, câu hỏi) + danh sách migration
 * @exports DataDb, EventRow, createDb
 * @reuses schemas (ClassRecord, ClassEvent), contracts (Question)
 * @standards CC-04, SEC-12 (IndexedDB, không localStorage; không thông tin đăng nhập)
 * @change openspec/changes/storage-local
 */
import type { Question } from "@classplay/contracts";
import type { ClassEvent, ClassRecord } from "@classplay/schemas";
import { Dexie, type Table } from "dexie";

/** Dòng sự kiện: IndexedDB không đánh chỉ mục boolean nên `synced` là 0 | 1; `order` tăng dần = thứ tự ghi. */
export interface EventRow {
  readonly deviceId: string;
  readonly seq: number;
  readonly sessionId: string;
  readonly synced: 0 | 1;
  readonly order: number;
  readonly event: ClassEvent;
}

/** CSDL dữ liệu lớp học. */
export interface DataDb {
  readonly dexie: Dexie;
  readonly classes: Table<ClassRecord, string>;
  readonly events: Table<EventRow, [string, number]>;
  readonly questions: Table<Question, string>;
}

/** Mở (hoặc tạo) CSDL `name`. Thêm version mới ở cuối, không sửa version cũ. */
export function createDb(name = "classplay-data"): DataDb {
  const dexie = new Dexie(name);
  dexie.version(1).stores({
    classes: "id, updatedAt",
    events: "[deviceId+seq], sessionId, order, [synced+order]",
    questions: "id",
  });
  return {
    dexie,
    classes: dexie.table<ClassRecord, string>("classes"),
    events: dexie.table<EventRow, [string, number]>("events"),
    questions: dexie.table<Question, string>("questions"),
  };
}
