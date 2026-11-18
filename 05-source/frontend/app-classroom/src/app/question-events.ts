/**
 * @file 05-source/frontend/app-classroom/src/app/question-events.ts
 * @purpose Báo "ngân hàng câu hỏi vừa đổi" (lưu từ file, soạn tay, xoá) cho phiên chơi đang chạy — trò chơi nhận câu mới ngay, không phải chọn lại trò
 * @exports questionsChanged, onQuestionsChanged
 * @reuses -
 * @standards CC-04 (không phụ thuộc chéo feature ↔ route), rule 4 (huỷ đăng ký khi dừng)
 * @change openspec/changes/fix-classroom-questions
 */

const listeners = new Set<() => void>();

/** Gọi sau mỗi lần ghi/xoá câu hỏi. */
export function questionsChanged(): void {
  for (const fn of [...listeners]) fn();
}

/** Đăng ký nghe; trả hàm huỷ. */
export function onQuestionsChanged(fn: () => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
