/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/answer-pick.ts
 * @purpose Chấm theo đáp án được bấm (chế độ "quay chọn người → câu hỏi"): trắc nghiệm đúng khi phương án nằm trong đáp án đúng, Đúng/Sai so với đáp án; câu tự luận ngắn → null (giáo viên chấm bằng thanh chấm); danh sách lựa chọn bấm được của một câu
 * @exports TRUE_ID, FALSE_ID, PickOption, pickOptions, judgeOption
 * @reuses @classplay/contracts (Question)
 * @standards CC-01 (thuần), rule 6 (sai vẫn được điểm tham gia — do model quyết định)
 * @change openspec/changes/add-lesson-pick-first
 */
import type { Question } from "@classplay/contracts";

/** Mã lựa chọn của câu Đúng/Sai. */
export const TRUE_ID = "true";
/** Mã lựa chọn "Sai". */
export const FALSE_ID = "false";

/** Một lựa chọn bấm được (văn bản = chữ của phương án; Đúng/Sai do giao diện dịch). */
export interface PickOption { readonly id: string; readonly text: Question["prompt"] | null }

/** Các lựa chọn của câu (rỗng = không chấm bằng bấm). */
export function pickOptions(q: Question): readonly PickOption[] {
  if (q.kind === "mcq") return q.options.map((o) => ({ id: o.id, text: o.text }));
  if (q.kind === "truefalse") return [{ id: TRUE_ID, text: null }, { id: FALSE_ID, text: null }];
  return [];
}

/** Lựa chọn `optionId` có đúng không (null = câu không chấm bằng bấm / mã lạ). */
export function judgeOption(q: Question, optionId: string): boolean | null {
  if (q.kind === "mcq") return q.options.some((o) => o.id === optionId) ? q.correctOptionIds.includes(optionId) : null;
  if (q.kind === "truefalse") return optionId === TRUE_ID ? q.answer : optionId === FALSE_ID ? !q.answer : null;
  return null;
}
