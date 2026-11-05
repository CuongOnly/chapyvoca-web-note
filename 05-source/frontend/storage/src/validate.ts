/**
 * @file 05-source/frontend/storage/src/validate.ts
 * @purpose Kiểm tra ở biên dùng chung cho mọi kho (memory và Dexie): parse cả lô tất-cả-hoặc-không, tóm tắt lớp, khoá sự kiện
 * @exports parseAll, summarize, keyText
 * @reuses schemas (Result), ports
 * @standards SEC-24 (mọi thứ ghi xuống đều qua Zod), CC-12 (một nơi dùng chung cho 2 kho)
 * @change openspec/changes/storage-local
 */
import { err, ok, type ClassRecord, type ClassSummary, type Result, type ValidationError } from "@classplay/schemas";
import type { EventKey } from "./ports/event-repo";

/** Parse từng phần tử; phần tử sai đầu tiên → lỗi (đường dẫn có chỉ số), không trả gì. */
export function parseAll<T>(parse: (item: unknown) => Result<T, ValidationError>, items: readonly unknown[]): Result<readonly T[], ValidationError> {
  const out: T[] = [];
  for (const [i, item] of items.entries()) {
    const r = parse(item);
    if (!r.ok) return err({ errorKey: r.error.errorKey, issues: r.error.issues.map((x) => ({ ...x, path: `${String(i)}.${x.path}` })) });
    out.push(r.value);
  }
  return ok(out);
}

/** Dòng tóm tắt của một lớp. */
export function summarize(c: ClassRecord): ClassSummary {
  return { id: c.id, name: c.name, gradeBand: c.gradeBand, studentCount: c.students.length, updatedAt: c.updatedAt };
}

/** Khoá dạng chuỗi cho Map (deviceId không chứa "#", xem idTextSchema). */
export function keyText(e: EventKey): string {
  return `${e.deviceId}#${String(e.seq)}`;
}
