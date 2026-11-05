/**
 * @file 05-source/frontend/app-classroom/src/features/class-roster/use-classes.ts
 * @purpose Hook React mỏng trên ClassRepo: danh sách lớp, lớp đang chọn (mặc định mới nhất), lưu/xoá/nhập/xuất
 * @exports ClassesApi, useClasses
 * @reuses storage (Repos, exportClass, importClass, BACKUP_MAX_BYTES), schemas (ClassRecord, ClassSummary)
 * @standards CC-04 (chỉ dùng cổng), SEC-12, SEC-24 (kiểm tra File.size trước khi đọc), CC-05
 * @change openspec/changes/roster-editor
 */
import type { ClassRecord, ClassSummary } from "@classplay/schemas";
import { BACKUP_MAX_BYTES, exportClass, importClass, type ImportError, type Repos } from "@classplay/storage";
import { useCallback, useEffect, useState } from "react";

/** Kết quả nhập file cho giao diện. */
export type ImportOutcome = "ok" | "too_big" | "conflict" | "invalid";

/** Thao tác lớp học cho giao diện. */
export interface ClassesApi {
  readonly list: readonly ClassSummary[] | null;
  readonly active: ClassRecord | null;
  select(id: string): Promise<void>;
  save(record: ClassRecord): Promise<boolean>;
  remove(id: string): Promise<void>;
  exportActive(): Promise<string | null>;
  importFile(file: Blob, overwrite: boolean): Promise<ImportOutcome>;
}

/** Lỗi nhập → kết quả giao diện. */
const outcomeOf = (e: ImportError): ImportOutcome => (e === "conflict" ? "conflict" : "invalid");

/** Lớp học trong kho `repos`. */
export function useClasses(repos: Repos): ClassesApi {
  const [list, setList] = useState<readonly ClassSummary[] | null>(null);
  const [active, setActive] = useState<ClassRecord | null>(null);
  const refresh = useCallback(async (pick?: string) => {
    const all = await repos.classes.list();
    const id = pick ?? all.at(0)?.id;
    const record = id === undefined ? null : ((await repos.classes.get(id)) ?? null);
    setList(all);
    setActive(record);
  }, [repos]);
  useEffect(() => { void refresh(); }, [refresh]);
  return {
    list, active,
    select: (id) => refresh(id),
    async save(record) { const r = await repos.classes.save(record); if (r.ok) await refresh(r.value.id); return r.ok; },
    async remove(id) { await repos.classes.remove(id); await refresh(); },
    async exportActive() { if (!active) return null; const r = await exportClass(repos.classes, active.id); return r.ok ? r.value : null; },
    async importFile(file, overwrite) {
      if (file.size > BACKUP_MAX_BYTES) return "too_big";
      const r = await importClass(repos.classes, await file.text(), { overwrite });
      if (!r.ok) return outcomeOf(r.error);
      await refresh(r.value.id);
      return "ok";
    },
  };
}
