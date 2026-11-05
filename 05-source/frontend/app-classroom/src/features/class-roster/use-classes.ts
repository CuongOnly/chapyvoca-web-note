/**
 * @file 05-source/frontend/app-classroom/src/features/class-roster/use-classes.ts
 * @purpose Hook React mỏng trên ClassRepo: danh sách lớp, lớp đang chọn (mặc định mới nhất), lưu/xoá/nhập/xuất
 * @exports ClassesApi, useClasses
 * @reuses storage (Repos, exportClass, importClass, BACKUP_MAX_BYTES), schemas (ClassRecord, ClassSummary)
 * @standards CC-04 (chỉ dùng cổng), SEC-24 (kiểm tra File.size trước khi đọc), CC-05
 * @change openspec/changes/roster-editor
 */
import type { ClassRecord, ClassSummary } from "@classplay/schemas";
import { BACKUP_MAX_BYTES, exportClass, importClass, type ImportError, type Repos } from "@classplay/storage";
import { useCallback, useEffect, useRef, useState } from "react";

/** Kết quả nhập file cho giao diện. */
export type ImportOutcome = "ok" | "conflict" | "invalid";

/** Thao tác lớp học cho giao diện. */
export interface ClassesApi {
  readonly list: readonly ClassSummary[] | null;
  readonly active: ClassRecord | null;
  select(id: string): Promise<void>;
  save(record: ClassRecord): Promise<boolean>;
  remove(id: string): Promise<void>;
  exportActive(): Promise<string | null>;
  /** Đọc file MỘT lần (kiểm tra File.size trước), trả kết quả và nội dung để có thể ghi đè sau xác nhận. */
  readFile(file: Blob): Promise<string | null>;
  importText(text: string, overwrite: boolean): Promise<ImportOutcome>;
}

/** Lỗi nhập → kết quả giao diện. */
const outcomeOf = (e: ImportError): ImportOutcome => (e === "conflict" ? "conflict" : "invalid");

/** Lớp học trong kho `repos`. */
export function useClasses(repos: Repos): ClassesApi {
  const [list, setList] = useState<readonly ClassSummary[] | null>(null);
  const [active, setActive] = useState<ClassRecord | null>(null);
  const ticket = useRef(0);
  const refresh = useCallback(async (pick?: string) => {
    const mine = ++ticket.current; // chọn A→B nhanh: chỉ kết quả của lần gọi cuối được áp dụng
    const all = await repos.classes.list();
    const id = pick ?? all.at(0)?.id;
    const record = id === undefined ? null : ((await repos.classes.get(id)) ?? null);
    if (mine !== ticket.current) return;
    setList(all);
    setActive(record);
  }, [repos]);
  useEffect(() => {
    void refresh();
    return () => { ticket.current += 1; }; // rời trang: bỏ mọi kết quả đang chờ
  }, [refresh]);
  return {
    list, active,
    select: (id) => refresh(id),
    async save(record) { const r = await repos.classes.save(record); if (r.ok) await refresh(r.value.id); return r.ok; },
    async remove(id) { await repos.classes.remove(id); await refresh(); },
    async exportActive() { if (!active) return null; const r = await exportClass(repos.classes, active.id); return r.ok ? r.value : null; },
    readFile: async (file) => (file.size > BACKUP_MAX_BYTES ? null : file.text()),
    async importText(text, overwrite) {
      const r = await importClass(repos.classes, text, { overwrite });
      if (!r.ok) return outcomeOf(r.error);
      await refresh(r.value.id);
      return "ok";
    },
  };
}
