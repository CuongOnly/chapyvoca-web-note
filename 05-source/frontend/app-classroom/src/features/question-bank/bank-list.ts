/**
 * @file 05-source/frontend/app-classroom/src/features/question-bank/bank-list.ts
 * @purpose Danh sách câu hỏi đã lưu (thuần, test được): mã id có dấu thời gian (q-/t-<base36>-<seq>) → câu mới nhất lên đầu; tóm tắt đáp án từng loại để giáo viên xem lại câu vừa tạo
 * @exports newQuestionId, sortNewest, answerOf, AnswerSummary
 * @reuses contracts (Question)
 * @standards UX-01 (thấy ngay câu vừa tạo), rule 7 (chữ cố định do giao diện dịch: trả mã, không trả câu)
 * @change openspec/changes/fix-classroom-questions
 */
import type { Question } from "@classplay/contracts";

const RAND_CHARS = 8;
const STAMP = /^[qt]-([0-9a-z]{6,12})-(\d{1,6})-/u;

/** Mã cho câu soạn tay: cùng dạng sắp được như câu nhập từ file (t-<thời gian base36>-000-<ngẫu nhiên>). */
export const newQuestionId = (now: number = Date.now()): string => `t-${now.toString(36)}-000-${crypto.randomUUID().slice(0, RAND_CHARS)}`;

/** Khoá thứ tự: dấu thời gian + số thứ tự trong lô; id cũ không có dấu thời gian → "" (xếp cuối). */
function orderKey(id: string): string {
  const m = STAMP.exec(id);
  return m ? `${(m[1] ?? "").padStart(12, "0")}-${(m[2] ?? "").padStart(6, "0")}` : "";
}

/** Mới nhất trước; cùng lô giữ thứ tự trong file. */
export function sortNewest(list: readonly Question[]): readonly Question[] {
  const keyed = list.map((q) => ({ q, k: orderKey(q.id) }));
  keyed.sort((a, b) => {
    const stampA = a.k.slice(0, 12);
    const stampB = b.k.slice(0, 12);
    if (stampA !== stampB) return stampA < stampB ? 1 : -1;
    return a.k < b.k ? -1 : a.k > b.k ? 1 : 0;
  });
  return keyed.map((x) => x.q);
}

/** Tóm tắt đáp án: chữ đáp án, hoặc mã để giao diện dịch (true/false). */
export type AnswerSummary = { readonly kind: "text"; readonly text: string } | { readonly kind: "bool"; readonly value: boolean };

/** Đáp án của một câu, gọn một dòng. */
export function answerOf(q: Question): AnswerSummary {
  switch (q.kind) {
    case "mcq": return { kind: "text", text: q.options.filter((o) => q.correctOptionIds.includes(o.id)).map((o) => o.text.text).join(" · ") };
    case "truefalse": return { kind: "bool", value: q.answer };
    case "short": return { kind: "text", text: q.accepted.join(" · ") };
    case "pairs": return { kind: "text", text: q.pairs.map((p) => `${p.left.text} → ${p.right.text}`).join(" · ") };
    case "sorting": return { kind: "text", text: q.categories.map((c) => c.label.text).join(" · ") };
    case "ordering": return { kind: "text", text: q.correctOrder.map((id) => q.items.find((i) => i.id === id)?.content.text ?? "").filter(Boolean).join(" → ") };
  }
}
