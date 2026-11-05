/**
 * @file 05-source/frontend/app-classroom/src/features/lesson-run/question-deck.ts
 * @purpose Bộ câu hỏi của một phiên chơi ("hỏi trước – gọi tên sau"): câu tiếp → hiện toàn màn (ghi question.shown) → thu gọn vào góc → chấm xong hiện đáp án + giải thích
 * @exports QuestionView, QuestionDeck, createQuestionDeck
 * @reuses domain (EventLog), contracts (Question)
 * @standards UX-01..03, rule 1 (sự kiện ghi trước khi hiển thị), CC-04
 * @change openspec/changes/lesson-questions
 */
import type { Question } from "@classplay/contracts";
import type { EventLog } from "@classplay/domain";

/** Cách hiển thị câu hỏi trên màn chiếu. */
export type QuestionView = "none" | "full" | "corner" | "answer";

/** Bộ câu hỏi. */
export interface QuestionDeck {
  next(): void;
  collapse(): void;
  reveal(): void;
  current(): Question | null;
  view(): QuestionView;
  /** Số câu chưa hỏi. */
  remaining(): number;
  /** Số thứ tự câu đang hiện (1-based) và tổng số câu. */
  position(): { readonly index: number; readonly total: number };
}

/** Bộ câu hỏi theo thứ tự đã lưu; mỗi lần đổi gọi `onChange`. */
export function createQuestionDeck(questions: readonly Question[], log: EventLog, onChange: () => void = () => undefined): QuestionDeck {
  let index = -1;
  let view: QuestionView = "none";
  const set = (v: QuestionView): void => { view = v; onChange(); };
  return {
    next() {
      index += 1;
      const q = questions.at(index);
      if (!q) { index = questions.length; set("none"); return; }
      log.append("question.shown", { questionId: q.id });
      set("full");
    },
    collapse() { if (view === "full") set("corner"); },
    reveal() { if (view === "corner" || view === "full") set("answer"); },
    current: () => (view === "none" ? null : (questions.at(index) ?? null)),
    view: () => view,
    remaining: () => Math.max(0, questions.length - index - 1),
    position: () => ({ index: index + 1, total: questions.length }),
  };
}
