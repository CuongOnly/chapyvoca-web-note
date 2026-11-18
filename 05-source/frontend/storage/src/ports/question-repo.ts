/**
 * @file 05-source/frontend/storage/src/ports/question-repo.ts
 * @purpose Cổng QuestionRepo: ghi nhiều câu hỏi (kiểm tra cả lô), đọc theo id, liệt kê, xoá
 * @exports QuestionRepo
 * @reuses contracts (Question), schemas (Result, ValidationError)
 * @standards CC-04, TS-03, SEC-12
 * @change openspec/changes/storage-local
 */
import type { Question } from "@classplay/contracts";
import type { Result, ValidationError } from "@classplay/schemas";

/** Kho câu hỏi. */
export interface QuestionRepo {
  /** Kiểm tra cả lô; một câu sai → không ghi gì. Trả số câu đã ghi. */
  putMany(questions: readonly unknown[]): Promise<Result<number, ValidationError>>;
  /** Câu hỏi theo id. */
  get(id: string): Promise<Question | undefined>;
  /** Mọi câu hỏi. */
  list(): Promise<readonly Question[]>;
  /** Xoá các câu theo id (id không có thì bỏ qua). Trả số câu đã xoá. */
  remove(ids: readonly string[]): Promise<number>;
}
