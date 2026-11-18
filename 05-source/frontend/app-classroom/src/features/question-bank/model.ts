/**
 * @file 05-source/frontend/app-classroom/src/features/question-bank/model.ts
 * @purpose Ngân hàng câu hỏi trên máy: danh sách câu đã lưu (mới nhất trước, đánh dấu câu vừa lưu), xoá câu, báo phiên chơi đang chạy khi ngân hàng đổi; nhập file trong Worker → bản xem trước (câu hợp lệ + lỗi theo dòng), lưu khi giáo viên xác nhận
 * @exports Preview, QuestionBank, useQuestionBank
 * @reuses content (importFileInWorker), storage (Repos), contracts (Question, GradeBand, Subject)
 * @standards SEC-24 (file là dữ liệu; xem trước rồi mới lưu), UX-01, CC-04 (chỉ dùng cổng)
 * @change openspec/changes/content-import
 */
import type { GradeBand, Question, Subject } from "@classplay/contracts";
import { importFileInWorker, type RowError } from "@classplay/content";
import type { Repos } from "@classplay/storage";
import { useCallback, useEffect, useState } from "react";
import { questionsChanged } from "../../app/question-events";
import { sortNewest } from "./bank-list";

/** Bản xem trước của một file. */
export interface Preview { readonly fileName: string; readonly items: readonly Question[]; readonly errors: readonly RowError[]; readonly rows: number }

/** Thao tác cho giao diện. */
export interface QuestionBank {
  readonly count: number | null;
  /** Câu đã lưu, mới nhất trước (null khi đang đọc). */
  readonly items: readonly Question[] | null;
  /** Mã các câu vừa lưu ở lần gần nhất (để làm nổi bật). */
  readonly fresh: ReadonlySet<string>;
  readonly preview: Preview | null;
  /** Mã lỗi đọc cả file (too_large, bad_xlsx, unsupported, timeout…) hoặc null. */
  readonly fileError: string | null;
  readonly busy: boolean;
  importFile(file: File, defaults: { readonly subject: Subject; readonly gradeBand: GradeBand }): Promise<void>;
  save(): Promise<void>;
  cancel(): void;
  /** Từ chối file trước khi đọc (vd. quá lớn). */
  reject(code: string): void;
  /** Đọc lại sau khi soạn tay; `savedId` = câu vừa lưu. */
  reload(savedId?: string): Promise<void>;
  /** Xoá một câu. */
  remove(id: string): Promise<void>;
}

/** Ngân hàng câu hỏi trên kho `repos`. */
export function useQuestionBank(repos: Repos): QuestionBank {
  const [items, setItems] = useState<readonly Question[] | null>(null);
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set());
  const [preview, setPreview] = useState<Preview | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => { setItems(sortNewest(await repos.questions.list())); }, [repos]);
  const changed = async (ids: readonly string[]): Promise<void> => { await refresh(); setFresh(new Set(ids)); questionsChanged(); };
  useEffect(() => { void refresh(); }, [refresh]);
  return {
    count: items?.length ?? null, items, fresh, preview, fileError, busy,
    async importFile(file, defaults) {
      setBusy(true); setFileError(null); setPreview(null);
      const r = await importFileInWorker({ kind: "questions", file, name: file.name, defaults });
      setBusy(false);
      if (!r.ok) { setFileError(r.error); return; }
      if (r.value.kind === "questions") setPreview({ fileName: file.name, ...r.value.result });
    },
    async save() {
      if (!preview || preview.items.length === 0) return;
      setBusy(true);
      const r = await repos.questions.putMany(preview.items);
      setBusy(false);
      if (r.ok) { await changed(preview.items.map((q) => q.id)); setPreview(null); } else setFileError("invalid"); // cập nhật số câu TRƯỚC khi đóng xem trước (không thoáng hiện "0 câu")
    },
    cancel() { setPreview(null); setFileError(null); },
    reject(code) { setPreview(null); setFileError(code); },
    reload: (savedId) => changed(savedId ? [savedId] : []),
    async remove(id) { await repos.questions.remove([id]); await changed([]); },
  };
}
