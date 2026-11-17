/**
 * @file 05-source/frontend/app-classroom/src/app/answers.ts
 * @purpose MỘT đường ghi câu trả lời của người tự học cho cả app (thẻ ôn, trò chơi, luyện dịch, luyện nói, thẻ chi tiết từ): đọc → recordReview → ghi tuần tự theo mục (hai câu trả lời cùng mục không ghi đè nhau), đúng ≥ 1 lần = "đã học" (domain isLearned); báo số liệu tổng đọc lại; không có IndexedDB → bỏ qua, không chặn bài học
 * @exports recordAnswer, recordAnswers, PROGRESS_EVENT
 * @reuses domain (recordReview), app/learner (learner, notifyLearner), schemas (LearnKind)
 * @standards ALG (SRS một chỗ), rule 6 (sai không trừ gì — chỉ đưa lên hàng ôn), CC-05
 * @change openspec/changes/add-learned-progress
 */
import { recordReview } from "@classplay/domain";
import type { LearnKind } from "@classplay/schemas";
import { learner, notifyLearner } from "./learner";

const pending = new Map<string, Promise<void>>();

/** Sự kiện cửa sổ khi tiến độ một mục đổi (danh sách từ / thanh tiến độ đang mở đọc lại). */
export const PROGRESS_EVENT = "classplay:progress";

/** Đọc → sửa → ghi một mục. */
async function write(kind: LearnKind, id: number, correct: boolean): Promise<void> {
  try {
    const old = (await learner().progressGet(kind, id)) ?? null;
    await learner().saveProgress(kind, id, recordReview(old, correct, Date.now()));
  } catch {
    // trình duyệt chặn lưu trữ → bỏ qua
  }
}

/** Ghi một câu trả lời (nối sau lần ghi trước của cùng mục). */
export function recordAnswer(kind: LearnKind, id: number, correct: boolean): Promise<void> {
  const key = kind + ":" + String(id);
  const next = (pending.get(key) ?? Promise.resolve()).then(() => write(kind, id, correct));
  pending.set(key, next);
  void next.then(() => {
    if (pending.get(key) === next) pending.delete(key);
    notifyLearner();
    if (typeof dispatchEvent === "function") dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: kind }));
  });
  return next;
}

/** Ghi nhiều mục cùng kết quả (ví dụ: các từ vựng có trong câu vừa dịch đúng). */
export function recordAnswers(kind: LearnKind, ids: readonly number[], correct: boolean): Promise<void> {
  return Promise.all([...new Set(ids)].map((id) => recordAnswer(kind, id, correct))).then(() => undefined);
}
