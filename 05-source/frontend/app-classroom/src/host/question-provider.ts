/**
 * @file 05-source/frontend/app-classroom/src/host/question-provider.ts
 * @purpose QuestionProvider của host cho game: lấy từ ngân hàng câu hỏi (nạp lười), lọc theo loại/độ khó/loại trừ, xoay vòng (đã dùng hết thì bắt đầu lại) — game gọi next() khi giáo viên bấm, không gọi mạng
 * @exports HostQuestions, createHostQuestions
 * @reuses contracts (Question, QuestionProvider, QuestionFilter)
 * @standards rule 5, ARCHITECTURE §4 (câu hỏi có kiểu; game khai báo kiểu cần)
 * @change openspec/changes/game-alchemist-match
 */
import type { Question, QuestionFilter, QuestionProvider } from "@classplay/contracts";

/** Provider + nạp danh sách khi ngân hàng câu hỏi sẵn sàng. */
export interface HostQuestions { readonly provider: QuestionProvider; set(list: readonly Question[]): void }

/** Câu hỏi khớp bộ lọc? */
function matches(q: Question, f: QuestionFilter | undefined): boolean {
  if (!f) return true;
  if (f.kinds && !f.kinds.includes(q.kind)) return false;
  if (f.minDifficulty !== undefined && q.difficulty < f.minDifficulty) return false;
  if (f.maxDifficulty !== undefined && q.difficulty > f.maxDifficulty) return false;
  return !(f.excludeIds?.includes(q.id) ?? false);
}

/** Tạo provider rỗng; set() nạp câu hỏi (thứ tự giữ nguyên như ngân hàng). */
export function createHostQuestions(): HostQuestions {
  let list: readonly Question[] = [];
  const used = new Set<string>();
  return {
    set(next) { list = next; used.clear(); },
    provider: {
      next(filter) {
        const pool = list.filter((q) => matches(q, filter));
        if (pool.length === 0) return null;
        const fresh = pool.find((q) => !used.has(q.id));
        if (!fresh) for (const q of pool) used.delete(q.id); // hết vòng: bắt đầu lại
        const q = fresh ?? pool[0];
        if (q) used.add(q.id);
        return q ?? null;
      },
      byId: (id) => list.find((q) => q.id === id),
    },
  };
}
