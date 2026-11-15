// @purpose Tách sẵn câu ví dụ của từng từ (thuần, cùng đầu vào → cùng kết quả): dùng ĐÚNG bộ tách parseExamples của app (nhập thẳng text.ts — Node 24 bỏ kiểu), giữ thứ tự, bỏ ví dụ không có chữ Hán hoặc quá dài, ghi vị trí từ mục tiêu trong câu (−1 nếu không có nguyên dạng, vd. động từ ly hợp bị tách)
// @exports examplesRows, MAX_FIELD
// @standards ADR-0015, SEC-24 (dữ liệu là DATA, giới hạn độ dài), ALG (tra O(1) lúc chạy), có test ở 06-testing/60-repo-gates/zh-packs.test.ts
import { parseExamples } from "../../../05-source/frontend/content/src/zh/text.ts";

/** Độ dài tối đa mỗi trường (khớp `mid` của zhVocabExamplesSchema). */
export const MAX_FIELD = 600;

/** Hàng chi tiết [id, ví dụ, cách dùng] + hàng chỉ mục [id, chữ Hán, …] → [id, zh, pinyin, vi, hit, tag][]. */
export function examplesRows(detailRows, indexRows) {
  const word = new Map(indexRows.map((r) => [r[0], String(r[1] ?? "")]));
  const out = [];
  for (const [id, text] of detailRows) {
    const target = word.get(id) ?? "";
    for (const e of parseExamples(String(text ?? ""))) {
      if (!e.zh || e.zh.length > MAX_FIELD || e.pinyin.length > MAX_FIELD || e.vi.length > MAX_FIELD) continue;
      out.push([id, e.zh, e.pinyin, e.vi, target ? e.zh.indexOf(target) : -1, e.tag.slice(0, 20)]);
    }
  }
  return out;
}
